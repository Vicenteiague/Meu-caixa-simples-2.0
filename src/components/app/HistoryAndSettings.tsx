import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Calendar,
  ChevronRight,
  Cloud,
  CloudOff,
  Crown,
  Download,
  FileText,
  LogOut,
  MessageCircle,
  Monitor,
  Moon,
  QrCode,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  Store,
  Sun,
  Target,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { format, isThisWeek, isThisYear, isToday, isYesterday, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { CATEGORY_LABELS, cn, formatBRL, WHATSAPP_SUPPORT_URL } from '../../lib/utils';
import type { BusinessSettings, BusinessType, ThemeMode, Transaction } from '../../types/finance';
import { Button, Card, CardContent, ConfirmDialog, Input, Switch } from '../ui/primitives';
import { PWAInstallSettingsCard } from './PWAInstallPrompt';

export function HistoryTab({
  transactions,
  onDelete,
}: {
  transactions: Transaction[];
  onDelete: (id: string) => void;
}) {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'income' | 'expense' | 'pix'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = transactions
    .filter((tx) => {
      if (filter === 'income' && tx.type !== 'income') return false;
      if (filter === 'expense' && tx.type !== 'expense') return false;
      if (filter === 'pix' && tx.category !== 'pix') return false;
      if (search) {
        const q = search.toLowerCase();
        const cat = (CATEGORY_LABELS[tx.category] || tx.category).toLowerCase();
        const desc = (tx.description || '').toLowerCase();
        return cat.includes(q) || desc.includes(q);
      }
      return true;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const formatDayHeader = (date: Date) => {
    if (isToday(date)) return 'Hoje';
    if (isYesterday(date)) return 'Ontem';
    if (isThisWeek(date)) return format(date, 'EEEE', { locale: ptBR });
    if (isThisYear(date)) return format(date, "d 'de' MMMM", { locale: ptBR });
    return format(date, "d 'de' MMMM 'de' yyyy", { locale: ptBR });
  };

  const grouped: Record<string, Transaction[]> = {};
  filtered.forEach((tx) => {
    const dayKey = format(parseISO(tx.date), 'yyyy-MM-dd');
    if (!grouped[dayKey]) grouped[dayKey] = [];
    grouped[dayKey].push(tx);
  });

  const handleDeleteClick = (id: string) => {
    if (confirmDeleteId === id) {
      onDelete(id);
      setConfirmDeleteId(null);
      toast.success('Registro excluído');
    } else {
      setConfirmDeleteId(id);
      setTimeout(() => setConfirmDeleteId((cur) => (cur === id ? null : cur)), 3000);
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar..."
          className="h-12 pl-11"
        />
      </div>

      <div className="flex gap-2 bg-muted p-1 rounded-xl overflow-x-auto">
        {(
          [
            { value: 'all', label: 'Tudo' },
            { value: 'income', label: 'Vendas' },
            { value: 'expense', label: 'Despesas' },
            { value: 'pix', label: 'Pix' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setFilter(tab.value)}
            className={cn(
              'flex-1 py-2 px-3 rounded-lg font-semibold text-sm transition-all whitespace-nowrap cursor-pointer',
              filter === tab.value
                ? tab.value === 'pix'
                  ? 'bg-blue-500 text-white shadow-sm'
                  : 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {Object.keys(grouped).length === 0 ? (
        <Card className="p-8">
          <div className="text-center">
            <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground font-medium">
              {search || filter !== 'all'
                ? 'Nenhum resultado encontrado'
                : 'Nenhuma movimentação ainda'}
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {Object.entries(grouped).map(([dayKey, items]) => (
            <div key={dayKey}>
              <p className="text-sm font-semibold text-muted-foreground mb-2 px-1 capitalize">
                {formatDayHeader(parseISO(dayKey))}
              </p>
              <Card className="overflow-hidden divide-y divide-border">
                {items.map((tx) => (
                  <div key={tx.id} className="flex items-center gap-3 p-4">
                    <div
                      className={cn(
                        'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
                        tx.category === 'pix'
                          ? 'bg-blue-500/10'
                          : tx.type === 'income'
                            ? 'bg-success-light'
                            : 'bg-destructive-light'
                      )}
                    >
                      {tx.category === 'pix' ? (
                        <QrCode className="w-5 h-5 text-blue-500" />
                      ) : tx.type === 'income' ? (
                        <ArrowUpCircle className="w-5 h-5 text-success" />
                      ) : (
                        <ArrowDownCircle className="w-5 h-5 text-destructive" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground truncate">
                        {CATEGORY_LABELS[tx.category] || tx.category}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {format(parseISO(tx.date), 'HH:mm', { locale: ptBR })}
                        {tx.description ? ` • ${tx.description}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'font-bold tabular-nums',
                          tx.type === 'income' ? 'text-success' : 'text-destructive'
                        )}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatBRL(tx.amount)}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteClick(tx.id)}
                        className={cn(
                          'h-9 w-9 transition-colors',
                          confirmDeleteId === tx.id
                            ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
                            : 'text-muted-foreground hover:text-destructive'
                        )}
                        aria-label={
                          confirmDeleteId === tx.id ? 'Confirmar exclusão' : 'Excluir registro'
                        }
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </Card>
            </div>
          ))}
        </div>
      )}

      {!user && transactions.length > 0 && (
        <p className="text-center text-xs text-muted-foreground">
          Modo local: dados neste aparelho
        </p>
      )}
      {!!user && transactions.some((t) => !t.synced) && (
        <p className="text-center text-xs text-muted-foreground">
          ⏳ Alguns registros aguardam sincronização
        </p>
      )}
    </div>
  );
}

const BUSINESS_TYPES: Array<{ value: BusinessType; label: string; emoji: string }> = [
  { value: 'geral', label: 'Geral', emoji: '🏪' },
  { value: 'alimentacao', label: 'Alimentação', emoji: '🍔' },
  { value: 'barbearia', label: 'Barbearia', emoji: '💈' },
  { value: 'feira', label: 'Feira', emoji: '🛒' },
  { value: 'artesanato', label: 'Artesanato', emoji: '🎨' },
  { value: 'servicos', label: 'Serviços', emoji: '🔧' },
];

export function SettingsTab({
  settings,
  onUpdateSettings,
  theme,
  onThemeChange,
  isOnline,
  pendingCount,
  transactions,
  onResetTransactions,
}: {
  settings: BusinessSettings;
  onUpdateSettings: (patch: Partial<BusinessSettings>) => void;
  theme: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
  isOnline: boolean;
  pendingCount: number;
  transactions: Transaction[];
  onResetTransactions: () => void;
}) {
  const {
    user,
    signOut,
    isSyncing,
    lastSyncAt,
    uploadLocalTransactions,
    downloadCloudTransactions,
    isSuperAdmin,
    isAdmin,
  } = useAuth();
  const navigate = useNavigate();
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  const handleUpload = async () => {
    if (!isOnline) {
      toast.error('Você precisa estar online para sincronizar');
      return;
    }
    const res = await uploadLocalTransactions();
    if (res.success) toast.success('Dados sincronizados com sucesso!');
    else toast.error('Erro ao sincronizar dados');
  };

  const handleDownload = async () => {
    if (!isOnline) {
      toast.error('Você precisa estar online para baixar dados');
      return;
    }
    const res = await downloadCloudTransactions();
    if (res.success) toast.success('Dados baixados da nuvem!');
    else toast.error('Erro ao baixar dados');
  };

  const handleSignOut = async () => {
    await signOut();
    toast.success('Você saiu da sua conta');
  };

  const handleExportCSV = () => {
    const header = ['Data', 'Tipo', 'Categoria', 'Pagamento', 'Descrição', 'Valor'];
    const rows = transactions.map((t) => [
      format(parseISO(t.date), 'dd/MM/yyyy HH:mm', { locale: ptBR }),
      t.type === 'income' ? 'Venda' : 'Despesa',
      CATEGORY_LABELS[t.category] || t.category,
      t.paymentMethod || '-',
      (t.description || '').replace(/"/g, '""'),
      t.amount.toFixed(2).replace('.', ','),
    ]);
    const csvContent =
      [header, ...rows].map((r) => r.map((c) => `"${c}"`).join(';')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `meu-caixa-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exportado com sucesso!');
  };

  const handleGoalChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    onUpdateSettings({ monthlyGoal: digits ? parseInt(digits, 10) : 0 });
  };

  return (
    <div className="space-y-4 stagger-children">
      {(isSuperAdmin || isAdmin) && (
        <Card className="border-[#BCA774]/60 bg-[#0F2F29] text-white">
          <CardContent className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#F7BC22]/20 border border-[#F7BC22]/45 flex items-center justify-center shrink-0">
                {isSuperAdmin ? (
                  <Crown className="w-5 h-5 text-[#F7BC22]" />
                ) : (
                  <Shield className="w-5 h-5 text-[#EADFAF]" />
                )}
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-white truncate">
                  {isSuperAdmin ? 'Painel Superadmin' : 'Painel Administrador'}
                </h3>
                <p className="text-xs text-[#EFFCFA]/80 truncate">
                  {isSuperAdmin
                    ? 'Acesso vitalício • Gerenciar admins e usuários'
                    : 'Acesso vitalício • Painel de administrador'}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              className="btn-primario h-9 px-4 rounded-full font-bold text-xs shrink-0"
              onClick={() => navigate('/admin')}
            >
              Abrir
            </Button>
          </CardContent>
        </Card>
      )}
      {user ? (
        <Card>
          <CardContent className="p-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
                <User className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold">{user.name || 'Minha Conta'}</h3>
                <p className="text-sm text-muted-foreground truncate">{user.email}</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-muted/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold">Status da sincronização</span>
                {isSyncing ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-primary" />
                ) : isOnline ? (
                  <Cloud className="w-4 h-4 text-success" />
                ) : (
                  <CloudOff className="w-4 h-4 text-muted-foreground" />
                )}
              </div>
              {lastSyncAt && (
                <p className="text-xs text-muted-foreground">
                  Última sync: {format(new Date(lastSyncAt), "dd/MM 'às' HH:mm", { locale: ptBR })}
                </p>
              )}
              {pendingCount > 0 && (
                <p className="text-xs text-warning font-semibold mt-1">
                  {pendingCount} registro(s) pendente(s)
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" className="h-12" onClick={handleUpload} disabled={isSyncing || !isOnline}>
                <Upload className="w-4 h-4" />
                Enviar
              </Button>
              <Button variant="outline" className="h-12" onClick={handleDownload} disabled={isSyncing || !isOnline}>
                <Cloud className="w-4 h-4" />
                Baixar
              </Button>
            </div>

            <Button
              variant="ghost"
              className="w-full h-10 text-destructive hover:text-destructive hover:bg-destructive-light"
              onClick={handleSignOut}
            >
              <LogOut className="w-4 h-4" />
              Sair da conta
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-primary/20 bg-accent/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-button">
                <Cloud className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-bold">Backup na Nuvem</h3>
                <p className="text-sm text-muted-foreground">Nunca perca seus dados</p>
              </div>
            </div>
            <div className="space-y-3 mb-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="text-success">✓</span> Acesse de qualquer dispositivo
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="text-success">✓</span> Backup automático
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="text-success">✓</span> Dados criptografados
              </div>
            </div>
            <Button className="w-full h-12 font-bold shadow-button" onClick={() => navigate('/planos')}>
              <User className="w-5 h-5" />
              Criar conta grátis
            </Button>
          </CardContent>
        </Card>
      )}

      <Card className="border-primary/20">
        <CardContent className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-foreground truncate">Planos</h3>
              <p className="text-xs text-muted-foreground truncate">
                7 dias grátis • Depois R$ 29,90/mês
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="shrink-0"
            onClick={() => navigate('/planos')}
          >
            Ver planos
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <a
            href={WHATSAPP_SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline" className="w-full h-12 gap-2">
              <MessageCircle className="w-5 h-5 text-success" />
              Falar com o suporte no WhatsApp
            </Button>
          </a>
        </CardContent>
      </Card>

      <PWAInstallSettingsCard />

      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
              <Store className="w-5 h-5 text-primary" />
            </div>
            <h3 className="font-bold text-lg">Meu Negócio</h3>
          </div>

          <div>
            <label className="block text-sm font-semibold text-muted-foreground mb-2">
              Nome do negócio
            </label>
            <Input
              value={settings.businessName}
              onChange={(e) => onUpdateSettings({ businessName: e.target.value })}
              placeholder="Ex: Barraca do João"
              className="h-12"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-muted-foreground mb-2">
              Tipo de negócio
            </label>
            <div className="grid grid-cols-3 gap-2">
              {BUSINESS_TYPES.map((bt) => (
                <button
                  key={bt.value}
                  type="button"
                  onClick={() => onUpdateSettings({ businessType: bt.value })}
                  className={cn(
                    'p-3 rounded-xl border-2 transition-all duration-200 flex flex-col items-center gap-1 cursor-pointer',
                    settings.businessType === bt.value
                      ? 'border-primary bg-accent'
                      : 'border-border hover:border-muted-foreground'
                  )}
                >
                  <span className="text-2xl">{bt.emoji}</span>
                  <span className="text-xs font-semibold">{bt.label}</span>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
              <Target className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-bold">Meta Mensal</h3>
              <p className="text-sm text-muted-foreground">Quanto você quer vender por mês</p>
            </div>
          </div>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-muted-foreground">
              R$
            </span>
            <Input
              type="text"
              inputMode="numeric"
              value={settings.monthlyGoal > 0 ? settings.monthlyGoal.toString() : ''}
              onChange={(e) => handleGoalChange(e.target.value)}
              placeholder="5000"
              className="h-14 pl-12 text-2xl font-bold"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <h3 className="font-bold mb-3">Aparência</h3>
          <div className="flex gap-2 bg-muted p-1 rounded-xl">
            {(
              [
                { value: 'light', icon: Sun, label: 'Claro' },
                { value: 'dark', icon: Moon, label: 'Escuro' },
                { value: 'system', icon: Monitor, label: 'Auto' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onThemeChange(opt.value)}
                className={cn(
                  'flex-1 py-2.5 px-3 rounded-lg font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer',
                  theme === opt.value
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <opt.icon className="w-4 h-4" />
                {opt.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
              <Cloud className="w-5 h-5 text-primary" />
            </div>
            <h3 className="font-bold">Sincronização</h3>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold">Sincronização automática</p>
              <p className="text-sm text-muted-foreground">Enviar dados quando online</p>
            </div>
            <Switch
              checked={settings.autoSync}
              onCheckedChange={(checked) => onUpdateSettings({ autoSync: checked })}
            />
          </div>
          <Button variant="outline" className="w-full h-12" disabled={!isOnline} onClick={handleExportCSV}>
            <Download className="w-5 h-5" />
            Exportar dados (CSV)
          </Button>
          {!isOnline && (
            <p className="text-xs text-center text-muted-foreground">
              Conecte-se à internet para exportar
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
              <Trash2 className="w-5 h-5 text-destructive" />
            </div>
            <div>
              <h3 className="font-bold">Resetar operações</h3>
              <p className="text-sm text-muted-foreground">
                Apaga todas as transações deste dispositivo
              </p>
            </div>
          </div>
          <Button
            variant="destructive"
            className="w-full h-12 gap-2"
            onClick={() => setResetDialogOpen(true)}
          >
            <Trash2 className="w-5 h-5" />
            Resetar todas as operações
          </Button>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={resetDialogOpen}
        onOpenChange={setResetDialogOpen}
        title="Resetar todas as operações?"
        description={
          <>
            Esta ação vai apagar <strong>todas as transações</strong> salvas neste dispositivo. Não
            é possível desfazer.
          </>
        }
        confirmLabel="Sim, apagar tudo"
        onConfirm={() => {
          onResetTransactions();
          toast.success('Todas as operações foram apagadas');
        }}
      />

      <Card>
        <CardContent className="p-0 divide-y divide-border">
          <Link
            to="/termos"
            className="flex items-center justify-between gap-3 p-4 hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-muted-foreground" />
              <span className="font-medium text-sm text-foreground">Termos de Uso</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </Link>
          <Link
            to="/privacidade"
            className="flex items-center justify-between gap-3 p-4 hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-muted-foreground" />
              <span className="font-medium text-sm text-foreground">Política de Privacidade</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </Link>
        </CardContent>
      </Card>

      <p className="text-center text-xs text-muted-foreground pt-4">
        Meu Caixa Simples v1.0.0 • Feito com ❤️ para pequenos empreendedores
      </p>
    </div>
  );
}
