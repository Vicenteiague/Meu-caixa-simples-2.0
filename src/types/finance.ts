export type TransactionType = 'income' | 'expense';

export type PaymentMethod = 'dinheiro' | 'pix' | 'debito' | 'credito';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  paymentMethod?: PaymentMethod;
  description?: string;
  date: string;
  createdAt: string;
  synced: boolean;
}

export interface Product {
  id: string;
  name: string;
  cost: number;
  price: number;
}

export type BusinessType =
  | 'geral'
  | 'alimentacao'
  | 'barbearia'
  | 'feira'
  | 'artesanato'
  | 'servicos';

export interface BusinessSettings {
  businessName: string;
  businessType: BusinessType;
  monthlyGoal: number;
  autoSync: boolean;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export type AppTab =
  | 'home'
  | 'pix'
  | 'products'
  | 'calculator'
  | 'reports'
  | 'history'
  | 'settings';

export interface PeriodSummary {
  totalIncome: number;
  totalExpense: number;
  profit: number;
  balance: number;
  transactionCount: number;
}

export interface Subscription {
  id: string;
  user_id: string;
  status: 'trial' | 'active' | 'expired';
  trial_started_at: string;
  trial_days: number;
}
