import { useCallback, useMemo } from 'react';
import {
  endOfDay,
  endOfMonth,
  endOfWeek,
  isWithinInterval,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { useLocalStorage } from './useLocalStorage';
import type { PeriodSummary, Transaction } from '../types/finance';

export const TRANSACTIONS_STORAGE_KEY = 'meu-caixa-transactions';

export function useTransactions() {
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>(
    TRANSACTIONS_STORAGE_KEY,
    []
  );

  const addTransaction = useCallback(
    (input: Omit<Transaction, 'id' | 'createdAt' | 'synced'>) => {
      const next: Transaction = {
        ...input,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        synced: false,
      };
      setTransactions((prev) => [next, ...prev]);
      return next;
    },
    [setTransactions]
  );

  const updateTransaction = useCallback(
    (id: string, patch: Partial<Transaction>) => {
      setTransactions((prev) =>
        prev.map((tx) => (tx.id === id ? { ...tx, ...patch, synced: false } : tx))
      );
    },
    [setTransactions]
  );

  const deleteTransaction = useCallback(
    (id: string) => {
      setTransactions((prev) => prev.filter((tx) => tx.id !== id));
    },
    [setTransactions]
  );

  const resetAllTransactions = useCallback(() => {
    setTransactions([]);
  }, [setTransactions]);

  const summarize = useCallback((items: Transaction[]): PeriodSummary => {
    const totalIncome = items
      .filter((t) => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const totalExpense = items
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    return {
      totalIncome,
      totalExpense,
      profit: totalIncome - totalExpense,
      balance: totalIncome - totalExpense,
      transactionCount: items.length,
    };
  }, []);

  const getDailySummary = useCallback(
    (date = new Date()): PeriodSummary => {
      const start = startOfDay(date);
      const end = endOfDay(date);
      const filtered = transactions.filter((t) =>
        isWithinInterval(parseISO(t.date), { start, end })
      );
      return summarize(filtered);
    },
    [transactions, summarize]
  );

  const getWeeklySummary = useCallback(
    (date = new Date()): PeriodSummary => {
      const start = startOfWeek(date, { weekStartsOn: 0 });
      const end = endOfWeek(date, { weekStartsOn: 0 });
      const filtered = transactions.filter((t) =>
        isWithinInterval(parseISO(t.date), { start, end })
      );
      return summarize(filtered);
    },
    [transactions, summarize]
  );

  const getMonthlySummary = useCallback(
    (date = new Date()): PeriodSummary => {
      const start = startOfMonth(date);
      const end = endOfMonth(date);
      const filtered = transactions.filter((t) =>
        isWithinInterval(parseISO(t.date), { start, end })
      );
      return summarize(filtered);
    },
    [transactions, summarize]
  );

  const getCustomSummary = useCallback(
    (startDate: Date, endDate: Date): PeriodSummary => {
      const start = startOfDay(startDate);
      const end = endOfDay(endDate);
      const filtered = transactions.filter((t) =>
        isWithinInterval(parseISO(t.date), { start, end })
      );
      return summarize(filtered);
    },
    [transactions, summarize]
  );

  const getTransactionsByPeriod = useCallback(
    (startDate: Date, endDate: Date): Transaction[] => {
      const start = startOfDay(startDate);
      const end = endOfDay(endDate);
      return transactions
        .filter((t) => isWithinInterval(parseISO(t.date), { start, end }))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    },
    [transactions]
  );

  const pendingSync = useMemo(
    () => transactions.filter((t) => !t.synced).length,
    [transactions]
  );

  const totalBalance = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const expense = transactions
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    return income - expense;
  }, [transactions]);

  return {
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getDailySummary,
    getWeeklySummary,
    getMonthlySummary,
    getCustomSummary,
    getTransactionsByPeriod,
    pendingSync,
    totalBalance,
    resetAllTransactions,
  };
}
