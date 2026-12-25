import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { endOfDay, startOfDay } from 'date-fns';
import { toast } from 'sonner';
import {
  AppHeader,
  BottomNav,
  ExpiredOverlay,
  QuickActions,
  RecentTransactions,
  SummaryCard,
  TrialBanner,
} from '../components/app/AppChrome';
import { HistoryTab, SettingsTab } from '../components/app/HistoryAndSettings';
import { OnboardingModal } from '../components/app/OnboardingModal';
import { ProductsTab, ProfitCalculatorTab } from '../components/app/ProductsAndCalculator';
import { PWAInstallBanner } from '../components/app/PWAInstallPrompt';
import { ReportsTab } from '../components/app/ReportsTab';
import { PRODUCTS_STORAGE_KEY, TransactionModal } from '../components/app/TransactionModal';
import { useAuth } from '../contexts/AuthContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useBusinessSettings, useTheme } from '../hooks/useThemeAndSettings';
import { useTransactions } from '../hooks/useTransactions';
import { calculateSalesProfit } from '../lib/profit';
import type { AppTab, Product, Transaction, TransactionType } from '../types/finance';

const TAB_TITLES: Record<AppTab, string> = {
  home: 'Início',
  products: 'Produtos',
  calculator: 'Calculadora de Preço',
  reports: 'Relatórios',
  history: 'Histórico',
  settings: 'Configurações',
};

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [modalType, setModalType] = useState<TransactionType | null>(null);

  const {
    user,
    subscription,
    isReadOnly,
    daysRemaining,
    isSyncing,
    isLifetime,
    uploadLocalTransactions,
  } = useAuth();
  const { isOnline } = useOnlineStatus();
  const {
    transactions,
    addTransaction,
    deleteTransaction,
    resetAllTransactions,
    getDailySummary,
    getWeeklySummary,
    getMonthlySummary,
    getCustomSummary,
    getTransactionsByPeriod,
    pendingSync,
    totalBalance,
  } = useTransactions();
  const { settings, updateSettings } = useBusinessSettings();
  const { theme, setTheme } = useTheme();
  const [products] = useLocalStorage<Product[]>(PRODUCTS_STORAGE_KEY, []);
  const lastAutoSyncKeyRef = useRef<string | null>(null);

  const handleManualSync = useCallback(async () => {
    if (!user) return;
    if (!isOnline) {
      toast.error('Você precisa estar online para sincronizar');
      return;
    }
    const res = await uploadLocalTransactions();
    if (res.success) {
      lastAutoSyncKeyRef.current = null;
      toast.success('Dados sincronizados com sucesso!');
    } else {
      toast.error('Não foi possível sincronizar agora. Tente novamente.');
    }
  }, [isOnline, uploadLocalTransactions, user]);

  useEffect(() => {
    if (!user || !isOnline || !settings.autoSync || pendingSync === 0 || isSyncing) {
      if (pendingSync === 0 || !isOnline) {
        lastAutoSyncKeyRef.current = null;
      }
      return;
    }

    const attemptKey = `${user.id}:${pendingSync}`;
    if (lastAutoSyncKeyRef.current === attemptKey) return;

    const timer = window.setTimeout(() => {
      lastAutoSyncKeyRef.current = attemptKey;
      void uploadLocalTransactions();
    }, 500);

    return () => window.clearTimeout(timer);
  }, [isOnline, isSyncing, pendingSync, settings.autoSync, uploadLocalTransactions, user]);

  const dailySummary = getDailySummary();
  const todayProfit = useMemo(() => {
    const now = new Date();
    const todayTx = getTransactionsByPeriod(startOfDay(now), endOfDay(now));
    return calculateSalesProfit(todayTx, products);
  }, [getTransactionsByPeriod, products]);

  const shouldShowOnboarding =
    !settings.onboardingDone &&
    (!settings.businessName ||
      settings.businessName === 'Meu Negócio' ||
      settings.businessName === 'Meu Caixa Simples');

  const handleAddTransaction = (tx: Omit<Transaction, 'id' | 'createdAt' | 'synced'>) => {
    if (isReadOnly) {
      toast.error('Período de teste expirado. Entre em contato para ativar sua conta.');
      return;
    }
    addTransaction(tx);
    toast.success(tx.type === 'income' ? 'Venda registrada!' : 'Despesa registrada!');
  };

  const handleOpenModal = (type: TransactionType) => {
    if (isReadOnly) {
      toast.error('Período de teste expirado. Entre em contato para ativar sua conta.');
      return;
    }
    setModalType(type);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <div className="space-y-4 stagger-children">
            {user?.name && (
              <div className="mb-2">
                <h2 className="text-xl font-bold text-foreground">
                  Olá, {user.name.split(' ')[0]}! 👋
                </h2>
                <p className="text-sm text-muted-foreground">Veja como está seu caixa hoje</p>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <SummaryCard type="income" value={dailySummary.totalIncome} label="Vendas Hoje" />
              <SummaryCard type="expense" value={dailySummary.totalExpense} label="Despesas Hoje" />
              <SummaryCard
                type="profit"
                value={todayProfit.knownProfit}
                label="Lucro do Dia"
                displayText={todayProfit.allUncosted ? 'Sem custo informado' : undefined}
                subtitle={
                  todayProfit.allUncosted
                    ? 'Faturamento normal'
                    : todayProfit.hasUncostedSales
                      ? `${todayProfit.uncostedCount} sem custo não somada${todayProfit.uncostedCount > 1 ? 's' : ''}`
                      : undefined
                }
              />
              <SummaryCard type="balance" value={totalBalance} label="Saldo Total" />
            </div>

            <QuickActions
              onAddIncome={() => handleOpenModal('income')}
              onAddExpense={() => handleOpenModal('expense')}
            />

            <RecentTransactions
              transactions={transactions}
              onViewAll={() => setActiveTab('history')}
            />
          </div>
        );
      case 'products':
        return <ProductsTab onOpenCalculator={() => setActiveTab('calculator')} />;
      case 'calculator':
        return <ProfitCalculatorTab />;
      case 'reports':
        return (
          <ReportsTab
            getDailySummary={getDailySummary}
            getWeeklySummary={getWeeklySummary}
            getMonthlySummary={getMonthlySummary}
            getCustomSummary={getCustomSummary}
            getTransactionsByPeriod={getTransactionsByPeriod}
            monthlyGoal={settings.monthlyGoal}
            businessName={settings.businessName}
          />
        );
      case 'history':
        return <HistoryTab transactions={transactions} onDelete={deleteTransaction} />;
      case 'settings':
        return (
          <SettingsTab
            settings={settings}
            onUpdateSettings={updateSettings}
            theme={theme}
            onThemeChange={setTheme}
            isOnline={isOnline}
            pendingCount={pendingSync}
            transactions={transactions}
            onResetTransactions={resetAllTransactions}
          />
        );
    }
  };

  const navTab: AppTab = activeTab;

  return (
    <div className="min-h-screen bg-background pb-20">
      <AppHeader
        isOnline={isOnline}
        isSyncing={isSyncing}
        pendingCount={pendingSync}
        businessName={settings.businessName}
        onSyncNow={() => void handleManualSync()}
      />
      {!!user && !isLifetime && (
        <TrialBanner
          daysRemaining={daysRemaining}
          isReadOnly={isReadOnly}
          status={subscription?.status}
        />
      )}
      {activeTab !== 'home' && (
        <div className="px-4 pt-4 pb-2 max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-foreground">{TAB_TITLES[activeTab]}</h2>
        </div>
      )}
      <main className="px-4 py-4 max-w-4xl mx-auto">{renderContent()}</main>
      <PWAInstallBanner />
      <BottomNav activeTab={navTab} onTabChange={setActiveTab} />
      <TransactionModal
        isOpen={modalType !== null}
        type={modalType || 'income'}
        onClose={() => setModalType(null)}
        onSubmit={handleAddTransaction}
      />
      <OnboardingModal
        open={shouldShowOnboarding}
        initialGoal={settings.monthlyGoal}
        onSave={({ businessName, monthlyGoal }) => {
          updateSettings({
            businessName,
            monthlyGoal,
            onboardingDone: true,
          });
          toast.success('Configuração salva!');
        }}
        onSkip={() => {
          updateSettings({
            businessName:
              settings.businessName === 'Meu Negócio'
                ? 'Meu Caixa Simples'
                : settings.businessName || 'Meu Caixa Simples',
            onboardingDone: true,
          });
        }}
      />
      {isReadOnly && !isLifetime && activeTab !== 'settings' && <ExpiredOverlay />}
    </div>
  );
}
