import React, { useState } from 'react';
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
import { PixTab } from '../components/app/PixSection';
import { ProductsTab, ProfitCalculatorTab } from '../components/app/ProductsAndCalculator';
import { ReportsTab } from '../components/app/ReportsTab';
import { TransactionModal } from '../components/app/TransactionModal';
import { useAuth } from '../contexts/AuthContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useBusinessSettings, useTheme } from '../hooks/useThemeAndSettings';
import { useTransactions } from '../hooks/useTransactions';
import type { AppTab, Transaction, TransactionType } from '../types/finance';

const TAB_TITLES: Record<AppTab, string> = {
  home: 'Início',
  pix: 'Pix',
  products: 'Produtos',
  calculator: 'Calculadora de Lucro',
  reports: 'Relatórios',
  history: 'Histórico',
  settings: 'Configurações',
};

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [modalType, setModalType] = useState<TransactionType | null>(null);

  const { user, subscription, isReadOnly, daysRemaining, isSyncing } = useAuth();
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

  const dailySummary = getDailySummary();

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
              <SummaryCard type="profit" value={dailySummary.profit} label="Lucro do Dia" />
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
      case 'pix':
        return <PixTab onAddPixTransaction={handleAddTransaction} />;
      case 'products':
        return <ProductsTab onOpenCalculator={() => setActiveTab('calculator')} />;
      case 'calculator':
        return <ProfitCalculatorTab onBack={() => setActiveTab('products')} />;
      case 'reports':
        return (
          <ReportsTab
            getDailySummary={getDailySummary}
            getWeeklySummary={getWeeklySummary}
            getMonthlySummary={getMonthlySummary}
            getCustomSummary={getCustomSummary}
            getTransactionsByPeriod={getTransactionsByPeriod}
            monthlyGoal={settings.monthlyGoal}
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

  const navTab: AppTab = activeTab === 'calculator' ? 'products' : activeTab;

  return (
    <div className="min-h-screen bg-background pb-20">
      <AppHeader
        isOnline={isOnline}
        isSyncing={isSyncing}
        pendingCount={pendingSync}
        businessName={settings.businessName}
      />
      {!!user && (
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
      <BottomNav activeTab={navTab} onTabChange={setActiveTab} />
      <TransactionModal
        isOpen={modalType !== null}
        type={modalType || 'income'}
        onClose={() => setModalType(null)}
        onSubmit={handleAddTransaction}
      />
      {isReadOnly && activeTab !== 'settings' && <ExpiredOverlay />}
    </div>
  );
}
