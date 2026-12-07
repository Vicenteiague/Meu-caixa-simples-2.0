import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Subscription, Transaction } from '../types/finance';
import { TRANSACTIONS_STORAGE_KEY } from '../hooks/useTransactions';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  whatsapp?: string;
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
}

const USERS_KEY = 'meu-caixa-users';
const SESSION_KEY = 'meu-caixa-session';
const LAST_SYNC_KEY = 'meu-caixa-last-sync';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(() =>
    localStorage.getItem(LAST_SYNC_KEY)
  );
  const [isSyncing, setIsSyncing] = useState(false);

  const loadSubscription = useCallback((u: AuthUser | null) => {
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

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AuthUser;
        setUser(parsed);
        loadSubscription(parsed);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [loadSubscription]);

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
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
      setUser(nextUser);
      loadSubscription(nextUser);
      return { error: null };
    },
    [loadSubscription]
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
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
      setUser(nextUser);
      loadSubscription(nextUser);
      return { error: null };
    },
    [loadSubscription]
  );

  const signInWithGoogle = useCallback(async () => {
    const accounts = readAccounts();
    const googleEmail = 'empreendedor@meucaixasimples.app';
    let existing = accounts.find((acc) => acc.email === googleEmail);
    if (!existing) {
      existing = {
        id: 'google-demo-user',
        email: googleEmail,
        password: '',
        name: 'Empreendedor',
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(USERS_KEY, JSON.stringify([...accounts, existing]));
    }
    const nextUser: AuthUser = {
      id: existing.id,
      email: existing.email,
      name: existing.name,
      whatsapp: existing.whatsapp,
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
    loadSubscription(nextUser);
    return { error: null };
  }, [loadSubscription]);

  const resetPasswordForEmail = useCallback(async (email: string) => {
    if (!email.includes('@')) {
      return { error: new Error('Invalid email') };
    }
    localStorage.setItem('meu-caixa-reset-email', email.trim().toLowerCase());
    return { error: null };
  }, []);

  const updatePassword = useCallback(async (newPassword: string) => {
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
  }, [user]);

  const signOut = useCallback(async () => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
    setSubscription(null);
  }, []);

  const uploadLocalTransactions = useCallback(async () => {
    if (!user) return { success: false };
    setIsSyncing(true);
    try {
      const raw = localStorage.getItem(TRANSACTIONS_STORAGE_KEY);
      const list: Transaction[] = raw ? JSON.parse(raw) : [];
      const synced = list.map((item) => ({ ...item, synced: true }));
      localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(synced));
      localStorage.setItem(`meu-caixa-cloud-${user.id}`, JSON.stringify(synced));
      const now = new Date().toISOString();
      localStorage.setItem(LAST_SYNC_KEY, now);
      setLastSyncAt(now);
      window.dispatchEvent(
        new CustomEvent('local-storage-sync', {
          detail: { key: TRANSACTIONS_STORAGE_KEY, newValue: JSON.stringify(synced) },
        })
      );
      return { success: true };
    } catch {
      return { success: false };
    } finally {
      setIsSyncing(false);
    }
  }, [user]);

  const downloadCloudTransactions = useCallback(async () => {
    if (!user) return { success: false };
    setIsSyncing(true);
    try {
      const raw = localStorage.getItem(`meu-caixa-cloud-${user.id}`);
      const cloud: Transaction[] = raw ? JSON.parse(raw) : [];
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
    } catch {
      return { success: false };
    } finally {
      setIsSyncing(false);
    }
  }, [user]);

  let isReadOnly = false;
  let daysRemaining: number | null = null;
  if (subscription) {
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
        subscription,
        isReadOnly,
        daysRemaining,
        uploadLocalTransactions,
        downloadCloudTransactions,
        lastSyncAt,
        isSyncing,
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
