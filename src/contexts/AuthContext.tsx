import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User as FirebaseUser,
} from 'firebase/auth';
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
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  SUPERADMIN_EMAIL,
  type AdminMember,
  type PaymentMethod,
  type Subscription,
  type Transaction,
  type UserRole,
} from '../types/finance';
import { TRANSACTIONS_STORAGE_KEY } from '../hooks/useTransactions';
import { OperationType, auth, db, googleProvider, handleFirestoreError } from '../lib/firebase';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  whatsapp?: string;
  photoUrl?: string;
  provider?: 'firebase' | 'local';
}

interface StoredAccount {
  id: string;
  email: string;
  password: string;
  name: string;
  whatsapp?: string;
  createdAt: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (
    email: string,
    password: string,
    meta?: { name?: string; whatsapp?: string }
  ) => Promise<{ error: Error | null }>;
  signInWithGoogle: () => Promise<{ error: Error | null }>;
  resetPasswordForEmail: (email: string) => Promise<{ error: Error | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  subscription: Subscription | null;
  isReadOnly: boolean;
  daysRemaining: number | null;
  uploadLocalTransactions: () => Promise<{ success: boolean }>;
  downloadCloudTransactions: () => Promise<{ success: boolean; transactions?: Transaction[] }>;
  lastSyncAt: string | null;
  isSyncing: boolean;
  role: UserRole;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  isLifetime: boolean;
  adminMember: AdminMember | null;
}

const USERS_KEY = 'meu-caixa-users';
const SESSION_KEY = 'meu-caixa-session';
const LAST_SYNC_KEY = 'meu-caixa-last-sync';
const LEGACY_DEMO_ID = 'google-demo-user';
const VALID_PAYMENT_METHODS = new Set<PaymentMethod>(['dinheiro', 'pix', 'debito', 'credito']);

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function isValidFirestoreId(id: string): boolean {
  return id.length >= 1 && id.length <= 128 && /^[a-zA-Z0-9_\-]+$/.test(id);
}

function mapFirebaseUser(fbUser: FirebaseUser): AuthUser {
  return {
    id: fbUser.uid,
    email: fbUser.email || '',
    name: fbUser.displayName || (fbUser.email ? fbUser.email.split('@')[0] : 'Usuário'),
    photoUrl: fbUser.photoURL || undefined,
    provider: 'firebase',
  };
}

function normalizeTransactionForCloud(tx: Transaction, ownerId: string) {
  const safeCategory = (tx.category || 'outros').trim().slice(0, 64) || 'outros';
  const safeAmount = Number.isFinite(tx.amount)
    ? Math.min(Math.max(tx.amount, 0), 100000000)
    : 0;
  const safeDate = (tx.date || new Date().toISOString()).slice(0, 40);
  const safeCreatedAt = (tx.createdAt || safeDate).slice(0, 40);

  const payload: Record<string, unknown> = {
    ownerId,
    type: tx.type === 'expense' ? 'expense' : 'income',
    amount: safeAmount,
    category: safeCategory,
    date: safeDate,
    createdAt: safeCreatedAt,
    updatedAt: serverTimestamp(),
  };

  if (tx.paymentMethod && VALID_PAYMENT_METHODS.has(tx.paymentMethod)) {
    payload.paymentMethod = tx.paymentMethod;
  }
  if (typeof tx.description === 'string' && tx.description.trim().length > 0) {
    payload.description = tx.description.trim().slice(0, 500);
  }
  return payload;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(() =>
    localStorage.getItem(LAST_SYNC_KEY)
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const [adminMember, setAdminMember] = useState<AdminMember | null>(null);
  const inFlightSyncRef = useRef<Map<string, Promise<void>>>(new Map());
  const syncedUidRef = useRef<string | null>(null);

  const loadLocalSubscription = useCallback((u: AuthUser | null) => {
    if (!u) {
      setSubscription(null);
      return;
    }
    const key = `meu-caixa-sub-${u.id}`;
    const raw = localStorage.getItem(key);
    if (raw) {
      try {
        setSubscription(JSON.parse(raw) as Subscription);
        return;
      } catch {
        // fallback below
      }
    }
    const created: Subscription = {
      id: crypto.randomUUID(),
      user_id: u.id,
      status: 'trial',
      trial_started_at: new Date().toISOString(),
      trial_days: 7,
    };
    localStorage.setItem(key, JSON.stringify(created));
    setSubscription(created);
  }, []);

  const ensureFirebaseUserDocs = useCallback((fbUser: FirebaseUser, force = false): Promise<void> => {
    const uid = fbUser.uid;
    if (!force && syncedUidRef.current === uid) {
      return Promise.resolve();
    }

    const existingPromise = inFlightSyncRef.current.get(uid);
    if (existingPromise) {
      return existingPromise;
    }

    const run = (async () => {
      try {
        const profilePath = `users/${uid}`;
        const profileRef = doc(db, 'users', uid);

        const safeEmail = (fbUser.email || '').trim().slice(0, 254);
        const safeName = (
          fbUser.displayName || (safeEmail ? safeEmail.split('@')[0] : 'Usuário')
        )
          .trim()
          .slice(0, 120);
        const safePhoto = fbUser.photoURL ? fbUser.photoURL.slice(0, 500) : undefined;

        let snap;
        try {
          snap = await getDoc(profileRef);
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, profilePath);
        }

        if (!snap.exists()) {
          const profileData: Record<string, unknown> = {
            uid,
            email: safeEmail,
            name: safeName,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (safePhoto) profileData.photoUrl = safePhoto;
          try {
            await setDoc(profileRef, profileData);
          } catch (error) {
            handleFirestoreError(error, OperationType.CREATE, profilePath);
          }
        } else {
          const existing = snap.data();
          const needsUpdate =
            existing.email !== safeEmail ||
            existing.name !== safeName ||
            (safePhoto && existing.photoUrl !== safePhoto);
          if (needsUpdate) {
            const patch: Record<string, unknown> = {
              email: safeEmail,
              name: safeName,
              updatedAt: serverTimestamp(),
            };
            if (safePhoto) patch.photoUrl = safePhoto;
            try {
              await updateDoc(profileRef, patch);
            } catch (error) {
              handleFirestoreError(error, OperationType.UPDATE, profilePath);
            }
          }
        }

        const subPath = `users/${uid}/meta/subscription`;
        const subRef = doc(db, 'users', uid, 'meta', 'subscription');
        let subSnap;
        try {
          subSnap = await getDoc(subRef);
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, subPath);
        }

        if (!subSnap.exists()) {
          const startedAt = new Date().toISOString();
          try {
            await setDoc(subRef, {
              ownerId: uid,
              status: 'trial',
              trial_started_at: startedAt,
              trial_days: 7,
              updatedAt: serverTimestamp(),
            });
          } catch (error) {
            handleFirestoreError(error, OperationType.CREATE, subPath);
          }
          setSubscription({
            id: `${uid}-subscription`,
            user_id: uid,
            status: 'trial',
            trial_started_at: startedAt,
            trial_days: 7,
          });
        } else {
          const data = subSnap.data();
          setSubscription({
            id: `${uid}-subscription`,
            user_id: uid,
            status: data.status as Subscription['status'],
            trial_started_at: String(data.trial_started_at),
            trial_days: Number(data.trial_days ?? 7),
          });
        }

        // Resolve Superadmin vs delegated Admin membership
        const normalizedEmail = safeEmail.toLowerCase();
        if (fbUser.emailVerified && normalizedEmail === SUPERADMIN_EMAIL) {
          setAdminMember(null);
        } else if (fbUser.emailVerified && normalizedEmail) {
          try {
            const adminQ = query(
              collection(db, 'admins'),
              where('email', '==', normalizedEmail),
              limit(1)
            );
            const adminSnap = await getDocs(adminQ);
            if (!adminSnap.empty) {
              const adminDoc = adminSnap.docs[0];
              const ad = adminDoc.data();
              const isActive = ad.active === true;

              if (isActive) {
                if (ad.uid !== uid) {
                  await updateDoc(doc(db, 'admins', adminDoc.id), {
                    uid,
                    updatedAt: serverTimestamp(),
                  });
                }

                const linkRef = doc(db, 'adminUsers', uid);
                const linkSnap = await getDoc(linkRef);
                if (!linkSnap.exists()) {
                  await setDoc(linkRef, {
                    uid,
                    email: normalizedEmail,
                    adminDocId: adminDoc.id,
                    createdAt: serverTimestamp(),
                  });
                } else if (linkSnap.data().adminDocId !== adminDoc.id) {
                  await deleteDoc(linkRef);
                  await setDoc(linkRef, {
                    uid,
                    email: normalizedEmail,
                    adminDocId: adminDoc.id,
                    createdAt: serverTimestamp(),
                  });
                }

                setAdminMember({
                  id: adminDoc.id,
                  email: String(ad.email),
                  name: String(ad.name),
                  role: 'admin',
                  active: true,
                  canViewUsers: Boolean(ad.canViewUsers),
                  canManageSubscriptions: Boolean(ad.canManageSubscriptions),
                  notes: ad.notes ? String(ad.notes) : undefined,
                  uid,
                  createdBy: String(ad.createdBy),
                });
              } else {
                setAdminMember(null);
              }
            } else {
              setAdminMember(null);
            }
          } catch (error) {
            setAdminMember(null);
            handleFirestoreError(error, OperationType.LIST, 'admins');
          }
        } else {
          setAdminMember(null);
        }

        syncedUidRef.current = uid;
      } finally {
        inFlightSyncRef.current.delete(uid);
      }
    })();

    inFlightSyncRef.current.set(uid, run);
    return run;
  }, []);

  useEffect(() => {
    // Purge legacy mock Google session if present so users sign in via real Google Auth
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AuthUser;
        if (parsed.id === LEGACY_DEMO_ID) {
          localStorage.removeItem(SESSION_KEY);
        }
      }
    } catch {
      localStorage.removeItem(SESSION_KEY);
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const mapped = mapFirebaseUser(fbUser);
        setUser(mapped);
        localStorage.removeItem(SESSION_KEY);
        loadLocalSubscription(mapped);
        try {
          await ensureFirebaseUserDocs(fbUser);
        } catch (err) {
          console.error('Failed to sync Firebase user profile:', err);
        } finally {
          setLoading(false);
        }
        return;
      }

      // Check for legacy local email/password session
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as AuthUser;
          if (parsed.id && parsed.id !== LEGACY_DEMO_ID) {
            setUser({ ...parsed, provider: 'local' });
            loadLocalSubscription(parsed);
            setLoading(false);
            return;
          }
        }
      } catch {
        // ignore
      }

      syncedUidRef.current = null;
      setAdminMember(null);
      setUser(null);
      setSubscription(null);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [ensureFirebaseUserDocs, loadLocalSubscription]);

  const readAccounts = (): StoredAccount[] => {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      return raw ? (JSON.parse(raw) as StoredAccount[]) : [];
    } catch {
      return [];
    }
  };

  const signIn = useCallback(
    async (email: string, password: string) => {
      const accounts = readAccounts();
      const found = accounts.find(
        (acc) => acc.email.toLowerCase() === email.trim().toLowerCase() && acc.password === password
      );
      if (!found) {
        return { error: new Error('Invalid login credentials') };
      }
      const nextUser: AuthUser = {
        id: found.id,
        email: found.email,
        name: found.name,
        whatsapp: found.whatsapp,
        provider: 'local',
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
      setUser(nextUser);
      loadLocalSubscription(nextUser);
      return { error: null };
    },
    [loadLocalSubscription]
  );

  const signUp = useCallback(
    async (email: string, password: string, meta?: { name?: string; whatsapp?: string }) => {
      const normalized = email.trim().toLowerCase();
      if (!normalized.includes('@')) {
        return { error: new Error('Invalid email address') };
      }
      const accounts = readAccounts();
      if (accounts.some((acc) => acc.email.toLowerCase() === normalized)) {
        return { error: new Error('User already registered') };
      }
      const newAcc: StoredAccount = {
        id: crypto.randomUUID(),
        email: normalized,
        password,
        name: meta?.name || normalized.split('@')[0],
        whatsapp: meta?.whatsapp || '',
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(USERS_KEY, JSON.stringify([...accounts, newAcc]));
      const nextUser: AuthUser = {
        id: newAcc.id,
        email: newAcc.email,
        name: newAcc.name,
        whatsapp: newAcc.whatsapp,
        provider: 'local',
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
      setUser(nextUser);
      loadLocalSubscription(nextUser);
      return { error: null };
    },
    [loadLocalSubscription]
  );

  const signInWithGoogle = useCallback(async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;
      const mapped = mapFirebaseUser(fbUser);
      localStorage.removeItem(SESSION_KEY);
      setUser(mapped);
      loadLocalSubscription(mapped);
      try {
        await ensureFirebaseUserDocs(fbUser);
      } catch (err) {
        console.error('Profile sync error after Google sign-in:', err);
      }
      return { error: null };
    } catch (error) {
      return {
        error: error instanceof Error ? error : new Error('Erro ao entrar com o Google'),
      };
    }
  }, [ensureFirebaseUserDocs, loadLocalSubscription]);

  const resetPasswordForEmail = useCallback(async (email: string) => {
    if (!email.includes('@')) {
      return { error: new Error('Invalid email') };
    }
    localStorage.setItem('meu-caixa-reset-email', email.trim().toLowerCase());
    return { error: null };
  }, []);

  const updatePassword = useCallback(
    async (newPassword: string) => {
      const resetEmail = localStorage.getItem('meu-caixa-reset-email') || user?.email;
      if (!resetEmail) {
        return { error: new Error('Sessão de recuperação não encontrada') };
      }
      const accounts = readAccounts();
      const updated = accounts.map((acc) =>
        acc.email === resetEmail ? { ...acc, password: newPassword } : acc
      );
      localStorage.setItem(USERS_KEY, JSON.stringify(updated));
      return { error: null };
    },
    [user]
  );

  const signOut = useCallback(async () => {
    localStorage.removeItem(SESSION_KEY);
    syncedUidRef.current = null;
    setAdminMember(null);
    if (auth.currentUser) {
      await firebaseSignOut(auth);
    }
    setUser(null);
    setSubscription(null);
  }, []);

  const uploadLocalTransactions = useCallback(async () => {
    if (!user) return { success: false };
    setIsSyncing(true);
    try {
      const raw = localStorage.getItem(TRANSACTIONS_STORAGE_KEY);
      const list: Transaction[] = raw ? JSON.parse(raw) : [];

      if (auth.currentUser && auth.currentUser.uid === user.id) {
        const uid = auth.currentUser.uid;
        await ensureFirebaseUserDocs(auth.currentUser);
        const path = `users/${uid}/transactions`;
        const validItems = list.filter((item) => item.id && isValidFirestoreId(item.id));
        const pendingItems = validItems.filter((item) => !item.synced);
        const itemsToUpload = pendingItems.length > 0 ? pendingItems : validItems;
        const chunkSize = 400;
        for (let i = 0; i < itemsToUpload.length; i += chunkSize) {
          const batch = writeBatch(db);
          const chunk = itemsToUpload.slice(i, i + chunkSize);
          chunk.forEach((item) => {
            const ref = doc(db, 'users', uid, 'transactions', item.id);
            batch.set(ref, normalizeTransactionForCloud(item, uid), { merge: false });
          });
          try {
            await batch.commit();
          } catch (error) {
            handleFirestoreError(error, OperationType.WRITE, path);
          }
        }
      } else {
        localStorage.setItem(`meu-caixa-cloud-${user.id}`, JSON.stringify(list));
      }

      const synced = list.map((item) => ({ ...item, synced: true }));
      localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(synced));
      const now = new Date().toISOString();
      localStorage.setItem(LAST_SYNC_KEY, now);
      setLastSyncAt(now);
      window.dispatchEvent(
        new CustomEvent('local-storage-sync', {
          detail: { key: TRANSACTIONS_STORAGE_KEY, newValue: JSON.stringify(synced) },
        })
      );
      return { success: true };
    } catch (error) {
      console.error('Upload sync failed:', error);
      return { success: false };
    } finally {
      setIsSyncing(false);
    }
  }, [ensureFirebaseUserDocs, user]);

  const downloadCloudTransactions = useCallback(async () => {
    if (!user) return { success: false };
    setIsSyncing(true);
    try {
      let cloud: Transaction[] = [];

      if (auth.currentUser && auth.currentUser.uid === user.id) {
        const uid = auth.currentUser.uid;
        const path = `users/${uid}/transactions`;
        const q = query(
          collection(db, path),
          where('ownerId', '==', uid),
          limit(200)
        );
        try {
          const snapshot = await getDocs(q);
          cloud = snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              type: data.type === 'expense' ? 'expense' : 'income',
              amount: Number(data.amount ?? 0),
              category: String(data.category ?? 'outros'),
              paymentMethod: data.paymentMethod as PaymentMethod | undefined,
              description: data.description ? String(data.description) : undefined,
              date: String(data.date ?? new Date().toISOString()),
              createdAt: String(data.createdAt ?? new Date().toISOString()),
              synced: true,
            };
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.LIST, path);
        }
      } else {
        const raw = localStorage.getItem(`meu-caixa-cloud-${user.id}`);
        cloud = raw ? JSON.parse(raw) : [];
      }

      localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(cloud));
      const now = new Date().toISOString();
      localStorage.setItem(LAST_SYNC_KEY, now);
      setLastSyncAt(now);
      window.dispatchEvent(
        new CustomEvent('local-storage-sync', {
          detail: { key: TRANSACTIONS_STORAGE_KEY, newValue: JSON.stringify(cloud) },
        })
      );
      return { success: true, transactions: cloud };
    } catch (error) {
      console.error('Download sync failed:', error);
      return { success: false };
    } finally {
      setIsSyncing(false);
    }
  }, [user]);

  const isSuperAdmin =
    !!user &&
    user.provider === 'firebase' &&
    user.email.trim().toLowerCase() === SUPERADMIN_EMAIL &&
    auth.currentUser?.emailVerified === true;
  const isAdmin = isSuperAdmin || (!!adminMember && adminMember.active);
  const isLifetime = isSuperAdmin || isAdmin;
  const role: UserRole = isSuperAdmin ? 'superadmin' : isAdmin ? 'admin' : 'user';

  let isReadOnly = false;
  let daysRemaining: number | null = null;
  let effectiveSubscription: Subscription | null = subscription;

  if (isLifetime && user) {
    isReadOnly = false;
    daysRemaining = null;
    effectiveSubscription = subscription
      ? { ...subscription, status: 'active' }
      : {
          id: `${user.id}-lifetime`,
          user_id: user.id,
          status: 'active',
          trial_started_at: new Date().toISOString(),
          trial_days: 0,
        };
  } else if (subscription) {
    if (subscription.status === 'active') {
      isReadOnly = false;
      daysRemaining = null;
    } else if (subscription.status === 'expired') {
      isReadOnly = true;
      daysRemaining = 0;
    } else {
      const start = new Date(subscription.trial_started_at).getTime();
      const elapsedDays = Math.floor((Date.now() - start) / (1000 * 60 * 60 * 24));
      const remaining = subscription.trial_days - elapsedDays;
      if (remaining <= 0) {
        isReadOnly = true;
        daysRemaining = 0;
      } else {
        isReadOnly = false;
        daysRemaining = remaining;
      }
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn,
        signUp,
        signInWithGoogle,
        resetPasswordForEmail,
        updatePassword,
        signOut,
        subscription: effectiveSubscription,
        isReadOnly,
        daysRemaining,
        uploadLocalTransactions,
        downloadCloudTransactions,
        lastSyncAt,
        isSyncing,
        role,
        isSuperAdmin,
        isAdmin,
        isLifetime,
        adminMember,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
