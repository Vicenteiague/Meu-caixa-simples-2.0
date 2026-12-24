import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Crown,
  Loader2,
  Pencil,
  Plus,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import { cn } from '../lib/utils';
import { SUPERADMIN_EMAIL, type AdminMember, type Subscription } from '../types/finance';
import { Button, Card, CardContent, ConfirmDialog, Input, Switch } from '../components/ui/primitives';

interface ManagedUser {
  uid: string;
  email: string;
  name: string;
  photoUrl?: string;
  subscriptionStatus: Subscription['status'] | 'none';
  trialStartedAt?: string;
  trialDays?: number;
}

interface AdminFormState {
  id?: string;
  name: string;
  email: string;
  canViewUsers: boolean;
  canManageSubscriptions: boolean;
  active: boolean;
  notes: string;
}

const EMPTY_FORM: AdminFormState = {
  name: '',
  email: '',
  canViewUsers: true,
  canManageSubscriptions: false,
  active: true,
  notes: '',
};

const STATUS_LABELS: Record<ManagedUser['subscriptionStatus'], string> = {
  trial: 'Teste',
  active: 'Ativo',
  expired: 'Expirado',
  none: 'Sem registro',
};

const STATUS_CLASSES: Record<ManagedUser['subscriptionStatus'], string> = {
  trial: 'bg-[#F7BC22]/20 text-[#EADFAF] border-[#F7BC22]/40',
  active: 'bg-[#216B50]/35 text-[#EFFCFA] border-[#216B50]/70',
  expired: 'bg-red-500/20 text-red-200 border-red-400/40',
  none: 'bg-[#255765]/30 text-[#EFFCFA]/70 border-[#255765]/60',
};

export default function AdminPage() {
  const navigate = useNavigate();
  const { user, loading, isSuperAdmin, isAdmin, adminMember } = useAuth();

  const canViewUsers = isSuperAdmin || Boolean(adminMember?.canViewUsers);
  const canManageSubscriptions = isSuperAdmin || Boolean(adminMember?.canManageSubscriptions);

  const [activeTab, setActiveTab] = useState<'admins' | 'users'>('admins');
  const [admins, setAdmins] = useState<AdminMember[]>([]);
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<AdminFormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<AdminMember | null>(null);
  const [updatingSubUid, setUpdatingSubUid] = useState<string | null>(null);

  useEffect(() => {
    if (!isSuperAdmin && isAdmin) {
      setActiveTab('users');
    }
  }, [isSuperAdmin, isAdmin]);

  const loadAdmins = useCallback(async () => {
    if (!isSuperAdmin) return;
    try {
      const q = query(collection(db, 'admins'), limit(100));
      const snap = await getDocs(q);
      const list: AdminMember[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          email: String(data.email ?? ''),
          name: String(data.name ?? ''),
          role: 'admin',
          active: Boolean(data.active),
          canViewUsers: Boolean(data.canViewUsers),
          canManageSubscriptions: Boolean(data.canManageSubscriptions),
          notes: data.notes ? String(data.notes) : undefined,
          uid: data.uid ? String(data.uid) : undefined,
          createdBy: String(data.createdBy ?? SUPERADMIN_EMAIL),
        };
      });
      list.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      setAdmins(list);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'admins');
    }
  }, [isSuperAdmin]);

  const loadUsers = useCallback(async () => {
    if (!canViewUsers) return;
    try {
      const q = query(collection(db, 'users'), limit(100));
      const snap = await getDocs(q);
      const results = await Promise.all(
        snap.docs.map(async (uDoc) => {
          const data = uDoc.data();
          let subStatus: ManagedUser['subscriptionStatus'] = 'none';
          let trialStartedAt: string | undefined;
          let trialDays: number | undefined;
          try {
            const subSnap = await getDoc(doc(db, 'users', uDoc.id, 'meta', 'subscription'));
            if (subSnap.exists()) {
              const s = subSnap.data();
              subStatus = (s.status as Subscription['status']) || 'trial';
              trialStartedAt = String(s.trial_started_at ?? new Date().toISOString());
              trialDays = Number(s.trial_days ?? 7);
            }
          } catch {
            // Keep default if subscription doc is unavailable
          }
          return {
            uid: uDoc.id,
            email: String(data.email ?? ''),
            name: String(data.name ?? 'Usuário'),
            photoUrl: data.photoUrl ? String(data.photoUrl) : undefined,
            subscriptionStatus: subStatus,
            trialStartedAt,
            trialDays,
          } satisfies ManagedUser;
        })
      );
      results.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      setUsers(results);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'users');
    }
  }, [canViewUsers]);

  const refreshAll = useCallback(async () => {
    if (!isSuperAdmin && !isAdmin) return;
    setLoadingData(true);
    try {
      const tasks: Array<Promise<void>> = [];
      if (isSuperAdmin) tasks.push(loadAdmins());
      if (canViewUsers) tasks.push(loadUsers());
      await Promise.all(tasks);
    } catch (err) {
      console.error('Failed to load admin panel data:', err);
      toast.error('Não foi possível carregar os dados do painel.');
    } finally {
      setLoadingData(false);
    }
  }, [canViewUsers, isAdmin, isSuperAdmin, loadAdmins, loadUsers]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const openCreateModal = () => {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (member: AdminMember) => {
    setForm({
      id: member.id,
      name: member.name,
      email: member.email,
      canViewUsers: member.canViewUsers,
      canManageSubscriptions: member.canManageSubscriptions,
      active: member.active,
      notes: member.notes || '',
    });
    setModalOpen(true);
  };

  const handleSaveAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) return;

    const cleanName = form.name.trim().slice(0, 120);
    const cleanEmail = form.email.trim().toLowerCase().slice(0, 254);
    const cleanNotes = form.notes.trim().slice(0, 300);

    if (!cleanName) {
      toast.error('Informe o nome do administrador.');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      toast.error('Informe um email Google válido.');
      return;
    }
    if (cleanEmail === SUPERADMIN_EMAIL) {
      toast.error('Este email já é o Superadmin principal.');
      return;
    }
    if (!form.id && admins.some((a) => a.email.toLowerCase() === cleanEmail)) {
      toast.error('Já existe um administrador cadastrado com este email.');
      return;
    }

    setSaving(true);
    try {
      if (form.id) {
        const ref = doc(db, 'admins', form.id);
        const patch: Record<string, unknown> = {
          name: cleanName,
          email: cleanEmail,
          active: form.active,
          canViewUsers: form.canViewUsers,
          canManageSubscriptions: form.canManageSubscriptions,
          updatedAt: serverTimestamp(),
        };
        if (cleanNotes) patch.notes = cleanNotes;
        try {
          await updateDoc(ref, patch);
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `admins/${form.id}`);
        }
        toast.success('Administrador atualizado!');
      } else {
        const newId = crypto.randomUUID();
        const ref = doc(db, 'admins', newId);
        const payload: Record<string, unknown> = {
          email: cleanEmail,
          name: cleanName,
          role: 'admin',
          active: form.active,
          canViewUsers: form.canViewUsers,
          canManageSubscriptions: form.canManageSubscriptions,
          createdBy: SUPERADMIN_EMAIL,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (cleanNotes) payload.notes = cleanNotes;
        try {
          await setDoc(ref, payload);
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `admins/${newId}`);
        }
        toast.success('Administrador adicionado com sucesso!');
      }
      setModalOpen(false);
      await loadAdmins();
    } catch (err) {
      console.error('Error saving admin:', err);
      toast.error('Erro ao salvar administrador.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (member: AdminMember) => {
    if (!isSuperAdmin) return;
    const nextActive = !member.active;
    try {
      await updateDoc(doc(db, 'admins', member.id), {
        active: nextActive,
        updatedAt: serverTimestamp(),
      });
      setAdmins((prev) =>
        prev.map((a) => (a.id === member.id ? { ...a, active: nextActive } : a))
      );
      toast.success(nextActive ? 'Administrador reativado.' : 'Administrador desativado.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `admins/${member.id}`);
    }
  };

  const handleDeleteAdmin = async () => {
    if (!isSuperAdmin || !deleteTarget) return;
    try {
      await deleteDoc(doc(db, 'admins', deleteTarget.id));
      setAdmins((prev) => prev.filter((a) => a.id !== deleteTarget.id));
      toast.success('Administrador removido.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `admins/${deleteTarget.id}`);
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleChangeSubscription = async (
    target: ManagedUser,
    nextStatus: Subscription['status']
  ) => {
    if (!canManageSubscriptions) return;
    setUpdatingSubUid(target.uid);
    const subPath = `users/${target.uid}/meta/subscription`;
    try {
      await updateDoc(doc(db, 'users', target.uid, 'meta', 'subscription'), {
        status: nextStatus,
        trial_started_at: target.trialStartedAt || new Date().toISOString(),
        trial_days: target.trialDays ?? 7,
        updatedAt: serverTimestamp(),
      });
      setUsers((prev) =>
        prev.map((u) => (u.uid === target.uid ? { ...u, subscriptionStatus: nextStatus } : u))
      );
      toast.success(`Status de ${target.name} alterado para ${STATUS_LABELS[nextStatus]}.`);
    } catch (error) {
      toast.error('Não foi possível alterar a assinatura deste usuário.');
      handleFirestoreError(error, OperationType.UPDATE, subPath);
    } finally {
      setUpdatingSubUid(null);
    }
  };

  const filteredAdmins = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return admins;
    return admins.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        (a.notes || '').toLowerCase().includes(q)
    );
  }, [admins, search]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [users, search]);

  const activeAdminsCount = admins.filter((a) => a.active).length;

  if (loading) {
    return (
      <div className="min-h-screen site-luxury-bg flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#EADFAF]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen site-luxury-bg flex items-center justify-center px-4 py-10">
        <Card className="w-full max-w-md bg-[#081921]/85 border border-[#BCA774]/40 text-white backdrop-blur-xl">
          <CardContent className="p-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-[#0F2F29] border border-[#BCA774]/45 flex items-center justify-center mx-auto">
              <Shield className="w-8 h-8 text-[#EADFAF]" />
            </div>
            <h1 className="text-2xl font-display font-bold text-white">Painel Administrativo</h1>
            <p className="text-sm text-[#EFFCFA]/80">
              Faça login com sua conta Google autorizada para acessar o painel de Superadmin ou
              Administrador.
            </p>
            <Button
              className="btn-primario w-full h-12 rounded-full font-bold"
              onClick={() => navigate('/auth')}
            >
              Entrar com Google
            </Button>
            <button
              type="button"
              onClick={() => navigate('/app')}
              className="text-sm text-[#EADFAF] hover:underline cursor-pointer"
            >
              Voltar para o app
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isSuperAdmin && !isAdmin) {
    return (
      <div className="min-h-screen site-luxury-bg flex items-center justify-center px-4 py-10">
        <Card className="w-full max-w-md bg-[#081921]/85 border border-[#BCA774]/40 text-white backdrop-blur-xl">
          <CardContent className="p-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-red-500/15 border border-red-400/40 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-8 h-8 text-red-300" />
            </div>
            <h1 className="text-xl font-display font-bold text-white">Acesso restrito</h1>
            <p className="text-sm text-[#EFFCFA]/80">
              A conta <strong className="text-[#EADFAF]">{user.email}</strong> não possui permissão
              de administrador. Solicite acesso ao Superadmin.
            </p>
            <Button
              variant="outline"
              className="w-full h-11 bg-[#0D233B]/80 border-[#BCA774]/40 text-[#EADFAF] hover:bg-[#255765]/60 hover:text-white"
              onClick={() => navigate('/app')}
            >
              Voltar para o app
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen site-luxury-bg pb-12 text-white">
      <header className="sticky top-0 z-40 bg-[#081921]/80 backdrop-blur-xl border-b border-[#BCA774]/20 safe-top">
        <div className="flex items-center justify-between px-4 h-14 max-w-3xl mx-auto">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate('/app')}
              className="w-9 h-9 rounded-xl bg-[#0F2F29]/80 border border-[#BCA774]/35 text-[#EADFAF] flex items-center justify-center hover:bg-[#216B50]/60 transition-colors cursor-pointer shrink-0"
              aria-label="Voltar ao app"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-bold text-base sm:text-lg text-white truncate flex items-center gap-2">
                {isSuperAdmin ? (
                  <>
                    <Crown className="w-5 h-5 text-[#F7BC22] shrink-0" />
                    Painel Superadmin
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5 text-[#EADFAF] shrink-0" />
                    Painel Administrador
                  </>
                )}
              </h1>
            </div>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F2F29]/90 border border-[#BCA774]/45 text-xs font-semibold text-[#EADFAF]">
            {isSuperAdmin ? 'Superadmin' : 'Admin'}
          </span>
        </div>
      </header>

      <main className="px-4 py-6 max-w-3xl mx-auto space-y-5">
        <Card className="bg-[#081921]/80 border border-[#BCA774]/40 text-white backdrop-blur-xl">
          <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#216B50] to-[#0F2F29] border border-[#BCA774]/50 flex items-center justify-center shrink-0">
                {isSuperAdmin ? (
                  <Crown className="w-6 h-6 text-[#F7BC22]" />
                ) : (
                  <Shield className="w-6 h-6 text-[#EADFAF]" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#EADFAF]">
                  {isSuperAdmin
                    ? 'Administrador Principal • Vitalício'
                    : 'Administrador Delegado • Vitalício'}
                </p>
                <p className="font-bold text-lg text-white truncate">{user.name}</p>
                <p className="text-sm text-[#EFFCFA]/75 truncate">{user.email}</p>
              </div>
            </div>

            {isSuperAdmin && (
              <Button
                className="btn-primario h-11 px-5 rounded-full font-bold text-sm shrink-0"
                onClick={openCreateModal}
              >
                <Plus className="w-4 h-4" />
                Adicionar Admin
              </Button>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-3 gap-3">
          <Card className="bg-[#081921]/75 border border-[#BCA774]/30 text-white">
            <CardContent className="p-4">
              <p className="text-xs text-[#EFFCFA]/70 font-medium">Admins</p>
              <p className="text-2xl font-bold text-[#EADFAF] tabular-nums mt-1">
                {isSuperAdmin ? admins.length + 1 : '—'}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-[#081921]/75 border border-[#BCA774]/30 text-white">
            <CardContent className="p-4">
              <p className="text-xs text-[#EFFCFA]/70 font-medium">Ativos</p>
              <p className="text-2xl font-bold text-emerald-300 tabular-nums mt-1">
                {isSuperAdmin ? activeAdminsCount + 1 : 'Ativo'}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-[#081921]/75 border border-[#BCA774]/30 text-white">
            <CardContent className="p-4">
              <p className="text-xs text-[#EFFCFA]/70 font-medium">Usuários</p>
              <p className="text-2xl font-bold text-white tabular-nums mt-1">
                {canViewUsers ? users.length : '—'}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-2 bg-[#081921]/75 border border-[#BCA774]/25 p-1 rounded-xl">
          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab('admins')}
              className={cn(
                'flex-1 py-2.5 px-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer',
                activeTab === 'admins'
                  ? 'bg-[#216B50] text-white border border-[#BCA774]/40'
                  : 'text-[#EFFCFA]/75 hover:text-white'
              )}
            >
              <Shield className="w-4 h-4" />
              Administradores
            </button>
          )}
          {canViewUsers && (
            <button
              type="button"
              onClick={() => setActiveTab('users')}
              className={cn(
                'flex-1 py-2.5 px-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer',
                activeTab === 'users'
                  ? 'bg-[#216B50] text-white border border-[#BCA774]/40'
                  : 'text-[#EFFCFA]/75 hover:text-white'
              )}
            >
              <Users className="w-4 h-4" />
              Usuários
            </button>
          )}
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#EADFAF]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              activeTab === 'admins'
                ? 'Buscar administrador por nome ou email...'
                : 'Buscar usuário por nome ou email...'
            }
            className="h-11 pl-11 bg-[#081921]/80 border-[#255765] text-white placeholder:text-[#EFFCFA]/55 focus-visible:border-[#EADFAF]"
          />
        </div>

        {loadingData ? (
          <Card className="bg-[#081921]/75 border border-[#BCA774]/25 p-10 text-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#EADFAF] mx-auto" />
          </Card>
        ) : activeTab === 'admins' && isSuperAdmin ? (
          <div className="space-y-3">
            {/* Pinned Superadmin Card */}
            <Card className="bg-[#0F2F29]/90 border border-[#F7BC22]/55 text-white">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#F7BC22]/20 border border-[#F7BC22]/50 flex items-center justify-center shrink-0">
                  <Crown className="w-5 h-5 text-[#F7BC22]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-white truncate">Superadmin Principal</p>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F7BC22]/20 text-[#EADFAF] border border-[#F7BC22]/45">
                      Vitalício
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#216B50]/45 text-emerald-200 border border-[#216B50]">
                      Protegido
                    </span>
                  </div>
                  <p className="text-sm text-[#EFFCFA]/80 truncate">{SUPERADMIN_EMAIL}</p>
                  <p className="text-xs text-[#EADFAF]/80 mt-0.5">
                    Login vitalício permanente • Adiciona, desativa e remove admins quando quiser
                  </p>
                </div>
              </CardContent>
            </Card>

            {filteredAdmins.length === 0 ? (
              <Card className="bg-[#081921]/75 border border-[#BCA774]/25 p-8 text-center">
                <Shield className="w-10 h-10 text-[#BCA774]/70 mx-auto mb-3" />
                <p className="font-semibold text-white">
                  {search
                    ? 'Nenhum administrador encontrado'
                    : 'Nenhum administrador subordinado ainda'}
                </p>
                <p className="text-sm text-[#EFFCFA]/70 mt-1">
                  {search
                    ? 'Tente outro termo de busca.'
                    : 'Adicione emails Google para delegar acesso administrativo abaixo de você.'}
                </p>
                {!search && (
                  <Button
                    className="btn-primario mt-4 h-11 px-5 rounded-full font-bold text-sm"
                    onClick={openCreateModal}
                  >
                    <Plus className="w-4 h-4" />
                    Adicionar primeiro Admin
                  </Button>
                )}
              </Card>
            ) : (
              filteredAdmins.map((member) => (
                <Card
                  key={member.id}
                  className={cn(
                    'bg-[#081921]/80 border text-white transition-all',
                    member.active ? 'border-[#BCA774]/35' : 'border-[#255765]/60 opacity-80'
                  )}
                >
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#0D233B] border border-[#BCA774]/35 flex items-center justify-center font-bold text-[#EADFAF] shrink-0">
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-bold text-white truncate">{member.name}</p>
                            <span
                              className={cn(
                                'text-[11px] font-semibold px-2 py-0.5 rounded-full border',
                                member.active
                                  ? 'bg-[#216B50]/40 text-emerald-200 border-[#216B50]'
                                  : 'bg-red-500/15 text-red-200 border-red-400/35'
                              )}
                            >
                              {member.active ? 'Ativo' : 'Revogado'}
                            </span>
                            {member.active && (
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F7BC22]/20 text-[#EADFAF] border border-[#F7BC22]/45">
                                Vitalício
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-[#EFFCFA]/80 truncate">{member.email}</p>
                          <div className="flex items-center gap-2 flex-wrap mt-2">
                            <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#0D233B] border border-[#255765] text-[#EFFCFA]/85 inline-flex items-center gap-1">
                              {member.uid ? (
                                <>
                                  <CheckCircle2 className="w-3 h-3 text-emerald-300" />
                                  Conectado
                                </>
                              ) : (
                                'Aguardando 1º login'
                              )}
                            </span>
                            {member.canViewUsers && (
                              <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#255765]/40 text-[#EFFCFA] border border-[#255765]">
                                Ver usuários
                              </span>
                            )}
                            {member.canManageSubscriptions && (
                              <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#9B8B5E]/25 text-[#EADFAF] border border-[#BCA774]/40">
                                Gerenciar assinaturas
                              </span>
                            )}
                          </div>
                          {member.notes && (
                            <p className="text-xs text-[#EFFCFA]/65 mt-2">{member.notes}</p>
                          )}
                        </div>
                      </div>

                      <Switch
                        checked={member.active}
                        onCheckedChange={() => void handleToggleActive(member)}
                        className={cn(member.active ? 'bg-[#216B50]' : 'bg-[#255765]/60')}
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#255765]/50">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-9 bg-[#0D233B]/80 border-[#255765] text-[#EADFAF] hover:bg-[#255765]/60 hover:text-white"
                        onClick={() => openEditModal(member)}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Editar
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-9 text-red-300 hover:text-red-200 hover:bg-red-500/15"
                        onClick={() => setDeleteTarget(member)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remover
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {!isSuperAdmin && (
              <Card className="bg-[#0D233B]/70 border border-[#BCA774]/30 text-white">
                <CardContent className="p-3.5 text-xs text-[#EFFCFA]/80 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#EADFAF] shrink-0" />
                  <span>
                    Você está conectado como <strong>Administrador</strong>. Somente o Superadmin (
                    {SUPERADMIN_EMAIL}) pode adicionar ou remover administradores.
                  </span>
                </CardContent>
              </Card>
            )}

            {filteredUsers.length === 0 ? (
              <Card className="bg-[#081921]/75 border border-[#BCA774]/25 p-8 text-center">
                <Users className="w-10 h-10 text-[#BCA774]/70 mx-auto mb-3" />
                <p className="font-semibold text-white">Nenhum usuário encontrado</p>
              </Card>
            ) : (
              filteredUsers.map((u) => {
                const emailLower = u.email.trim().toLowerCase();
                const isUserSuper = emailLower === SUPERADMIN_EMAIL;
                const isUserAdmin =
                  isUserSuper ||
                  admins.some((a) => a.active && a.email.trim().toLowerCase() === emailLower);

                return (
                  <Card
                    key={u.uid}
                    className="bg-[#081921]/80 border border-[#BCA774]/30 text-white"
                  >
                    <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#0F2F29] border border-[#BCA774]/35 flex items-center justify-center font-bold text-[#EADFAF] shrink-0">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-bold text-white truncate">{u.name}</p>
                            {isUserAdmin ? (
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F7BC22]/20 text-[#EADFAF] border border-[#F7BC22]/45">
                                {isUserSuper ? 'Superadmin • Vitalício' : 'Admin • Vitalício'}
                              </span>
                            ) : (
                              <span
                                className={cn(
                                  'text-[11px] font-semibold px-2 py-0.5 rounded-full border',
                                  STATUS_CLASSES[u.subscriptionStatus]
                                )}
                              >
                                {STATUS_LABELS[u.subscriptionStatus]}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-[#EFFCFA]/75 truncate">{u.email}</p>
                        </div>
                      </div>

                      {!isUserAdmin &&
                        canManageSubscriptions &&
                        u.subscriptionStatus !== 'none' && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            {(['trial', 'active', 'expired'] as const).map((status) => (
                              <button
                                key={status}
                                type="button"
                                disabled={
                                  updatingSubUid === u.uid || u.subscriptionStatus === status
                                }
                                onClick={() => void handleChangeSubscription(u, status)}
                                className={cn(
                                  'px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer disabled:opacity-60',
                                  u.subscriptionStatus === status
                                    ? 'bg-[#216B50] border-[#BCA774]/60 text-white'
                                    : 'bg-[#0D233B]/80 border-[#255765] text-[#EFFCFA]/75 hover:text-white'
                                )}
                              >
                                {STATUS_LABELS[status]}
                              </button>
                            ))}
                          </div>
                        )}
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        )}
      </main>

      {/* Add / Edit Admin Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#081921] border border-[#BCA774]/45 text-white shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-display font-bold text-white">
                {form.id ? 'Editar Administrador' : 'Novo Administrador'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-[#255765]/50 flex items-center justify-center text-[#EFFCFA]/80 cursor-pointer"
                aria-label="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAdmin} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#EFFCFA] mb-1.5">Nome</label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Ex: Maria Souza"
                  className="h-11 bg-[#0D233B] border-[#255765] text-white placeholder:text-[#EFFCFA]/50 focus-visible:border-[#EADFAF]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#EFFCFA] mb-1.5">
                  Email Google
                </label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="admin@gmail.com"
                  className="h-11 bg-[#0D233B] border-[#255765] text-white placeholder:text-[#EFFCFA]/50 focus-visible:border-[#EADFAF]"
                />
              </div>

              <div className="space-y-3 rounded-xl bg-[#0D233B]/70 border border-[#255765] p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#EADFAF]">
                  Permissões
                </p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">Acesso ativo</p>
                    <p className="text-xs text-[#EFFCFA]/65">Permite entrar no painel admin</p>
                  </div>
                  <Switch
                    checked={form.active}
                    onCheckedChange={(v) => setForm((f) => ({ ...f, active: v }))}
                    className={form.active ? 'bg-[#216B50]' : 'bg-[#255765]/60'}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">Ver usuários</p>
                    <p className="text-xs text-[#EFFCFA]/65">Visualizar contas cadastradas</p>
                  </div>
                  <Switch
                    checked={form.canViewUsers}
                    onCheckedChange={(v) => setForm((f) => ({ ...f, canViewUsers: v }))}
                    className={form.canViewUsers ? 'bg-[#216B50]' : 'bg-[#255765]/60'}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">Gerenciar assinaturas</p>
                    <p className="text-xs text-[#EFFCFA]/65">Alterar Teste / Ativo / Expirado</p>
                  </div>
                  <Switch
                    checked={form.canManageSubscriptions}
                    onCheckedChange={(v) =>
                      setForm((f) => ({ ...f, canManageSubscriptions: v }))
                    }
                    className={form.canManageSubscriptions ? 'bg-[#216B50]' : 'bg-[#255765]/60'}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#EFFCFA] mb-1.5">
                  Observações (opcional)
                </label>
                <Input
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Ex: Suporte comercial"
                  className="h-11 bg-[#0D233B] border-[#255765] text-white placeholder:text-[#EFFCFA]/50 focus-visible:border-[#EADFAF]"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 h-11 bg-transparent border-[#255765] text-[#EFFCFA] hover:bg-[#255765]/40 hover:text-white"
                  onClick={() => setModalOpen(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="btn-primario flex-1 h-11 rounded-full font-bold"
                  disabled={saving}
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Salvar'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Remover administrador?"
        description={
          <>
            Tem certeza que deseja remover{' '}
            <strong>{deleteTarget?.name}</strong> ({deleteTarget?.email}) da lista de
            administradores? O acesso será revogado imediatamente.
          </>
        }
        confirmLabel="Sim, remover"
        onConfirm={() => void handleDeleteAdmin()}
      />
    </div>
  );
}
