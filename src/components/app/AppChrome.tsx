import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Calculator,
  ChevronRight,
  Clock,
  Cloud,
  CloudOff,
  Crown,
  History,
  Home,
  Lock,
  Minus,
  Package,
  PieChart,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  Smartphone,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  Wallet,
  WifiOff,
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { CATEGORY_LABELS, cn, formatBRL } from '../../lib/utils';
import type { AppTab, Transaction } from '../../types/finance';
import { Button, Card } from '../ui/primitives';

const NAV_ITEMS: Array<{ id: AppTab; label: string; icon: React.ReactNode }> = [
  { id: 'home', label: 'Início', icon: <Home /> },
  { id: 'products', label: 'Produtos', icon: <Package /> },
  { id: 'calculator', label: 'Preço', icon: <Calculator /> },
  { id: 'reports', label: 'Relatórios', icon: <PieChart /> },
  { id: 'history', label: 'Histórico', icon: <History /> },
  { id: 'settings', label: 'Ajustes', icon: <Settings /> },
];

export function BottomNav({
  activeTab,
  onTabChange,
}: {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
}) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border safe-bottom">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={cn(
                'flex flex-col items-center justify-center flex-1 h-full py-2 transition-all duration-200 active:scale-95 touch-manipulation cursor-pointer',
                active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <div className={cn('p-1.5 rounded-xl transition-all duration-200', active && 'bg-accent')}>
                <div className={cn('w-6 h-6 transition-transform duration-200', active && 'scale-110')}>
                  {item.icon}
                </div>
              </div>
              <span className={cn('text-xs mt-1 font-medium transition-all duration-200', active && 'font-bold')}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function AppHeader({
  isOnline,
  isSyncing = false,
  pendingCount = 0,
  businessName = 'Meu Caixa',
}: {
  isOnline: boolean;
  isSyncing?: boolean;
  pendingCount?: number;
  businessName?: string;
}) {
  const { user, isSuperAdmin, isAdmin } = useAuth();
  const navigate = useNavigate();
  const loggedIn = !!user;

  return (
    <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b border-border safe-top">
      <div className="flex items-center justify-between px-4 h-14 max-w-lg mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">
              {businessName.charAt(0).toUpperCase() || 'M'}
            </span>
          </div>
          <h1 className="font-bold text-lg text-foreground truncate max-w-32">{businessName}</h1>
        </div>

        <div className="flex items-center gap-2">
          {(isSuperAdmin || isAdmin) && (
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="flex items-center justify-center w-8 h-8 rounded-full bg-[#F7BC22]/15 border border-[#BCA774]/50 text-[#9A793A] dark:text-[#EADFAF] hover:opacity-85 active:scale-95 transition-all cursor-pointer touch-manipulation"
              aria-label={isSuperAdmin ? 'Painel Superadmin' : 'Painel Administrador'}
              title={isSuperAdmin ? 'Painel Superadmin' : 'Painel Administrador'}
            >
              {isSuperAdmin ? <Crown className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
            </button>
          )}
          {loggedIn && pendingCount > 0 && (
            <button
              type="button"
              onClick={() =>
                toast.info(
                  pendingCount === 1
                    ? '1 item aguardando sincronização'
                    : `${pendingCount} itens aguardando sincronização`
                )
              }
              className="flex items-center gap-1 px-2 py-1 rounded-full bg-warning-light text-warning text-xs font-semibold hover:opacity-85 active:scale-95 transition-all cursor-pointer touch-manipulation"
              aria-label={
                pendingCount === 1
                  ? '1 item aguardando sincronização'
                  : `${pendingCount} itens aguardando sincronização`
              }
            >
              <CloudOff className="w-3 h-3" />
              <span>{pendingCount}</span>
            </button>
          )}
          {isSyncing ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent text-accent-foreground text-xs font-medium">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Sincronizando</span>
            </div>
          ) : loggedIn ? (
            <div
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors',
                isOnline ? 'bg-success-light text-success' : 'bg-muted text-muted-foreground'
              )}
            >
              {isOnline ? (
                <>
                  <Cloud className="w-3.5 h-3.5" />
                  <span>Sincronizado</span>
                </>
              ) : (
                <>
                  <CloudOff className="w-3.5 h-3.5" />
                  <span>Offline</span>
                </>
              )}
            </div>
          ) : (
            <div
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors',
                isOnline ? 'bg-muted text-muted-foreground' : 'bg-destructive-light text-destructive'
              )}
            >
              {isOnline ? (
                <>
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Modo local</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5" />
                  <span>Offline</span>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

const SUMMARY_STYLES = {
  income: {
    icon: ArrowUpCircle,
    bgClass: 'bg-success-light',
    iconClass: 'text-success',
    valueClass: 'text-success',
  },
  expense: {
    icon: ArrowDownCircle,
    bgClass: 'bg-destructive-light',
    iconClass: 'text-destructive',
    valueClass: 'text-destructive',
  },
  profit: {
    icon: TrendingUp,
    bgClass: 'bg-accent',
    iconClass: 'text-primary',
    valueClass: 'text-primary',
  },
  balance: {
    icon: Wallet,
    bgClass: 'bg-secondary',
    iconClass: 'text-foreground',
    valueClass: 'text-foreground',
  },
} as const;

export function SummaryCard({
  type,
  value,
  label,
  className,
}: {
  type: keyof typeof SUMMARY_STYLES;
  value: number;
  label: string;
  className?: string;
}) {
  const cfg = SUMMARY_STYLES[type];
  const negative = value < 0;
  const IconComp = negative && type === 'profit' ? TrendingDown : cfg.icon;
  const valueClass = negative ? 'text-destructive' : cfg.valueClass;

  return (
    <Card className={cn('overflow-hidden', className)}>
      <div className="p-4">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0',
              cfg.bgClass
            )}
          >
            <IconComp className={cn('w-5 h-5', negative ? 'text-destructive' : cfg.iconClass)} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground font-medium truncate">{label}</p>
            <p className={cn('text-base font-bold truncate tabular-nums', valueClass)}>
              {negative ? '-' : ''}
              {formatBRL(Math.abs(value))}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}

export function QuickActions({
  onAddIncome,
  onAddExpense,
}: {
  onAddIncome: () => void;
  onAddExpense: () => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Button variant="income" size="lg" onClick={onAddIncome} className="h-16 text-base">
        <Plus className="w-6 h-6" />
        <span>Venda</span>
      </Button>
      <Button variant="expense" size="lg" onClick={onAddExpense} className="h-16 text-base">
        <Minus className="w-6 h-6" />
        <span>Despesa</span>
      </Button>
    </div>
  );
}

export function RecentTransactions({
  transactions,
  onViewAll,
}: {
  transactions: Transaction[];
  onViewAll: () => void;
}) {
  const recent = transactions.slice(0, 5);

  if (recent.length === 0) {
    return (
      <Card className="p-6">
        <div className="text-center py-8">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            <ArrowUpCircle className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground font-medium">Nenhuma movimentação ainda</p>
          <p className="text-sm text-muted-foreground mt-1">
            Registre sua primeira venda ou despesa
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="p-4 pb-2 flex items-center justify-between">
        <h3 className="font-bold text-lg">Recentes</h3>
        <button
          type="button"
          onClick={onViewAll}
          className="text-sm text-primary font-semibold flex items-center gap-1 hover:underline cursor-pointer"
        >
          Ver tudo
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
      <div className="divide-y divide-border">
        {recent.map((tx) => (
          <div
            key={tx.id}
            className="flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors"
          >
            <div
              className={cn(
                'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
                tx.type === 'income' ? 'bg-success-light' : 'bg-destructive-light'
              )}
            >
              {tx.type === 'income' ? (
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
                {format(parseISO(tx.date), "dd 'de' MMM", { locale: ptBR })}
                {tx.description ? ` • ${tx.description}` : ''}
              </p>
            </div>
            <div
              className={cn(
                'font-bold text-right tabular-nums',
                tx.type === 'income' ? 'text-success' : 'text-destructive'
              )}
            >
              {tx.type === 'income' ? '+' : '-'}
              {formatBRL(tx.amount)}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function TrialBanner({
  daysRemaining,
  isReadOnly,
  status,
}: {
  daysRemaining: number | null;
  isReadOnly: boolean;
  status?: string;
}) {
  if (status === 'active') return null;

  if (isReadOnly) {
    return (
      <Card className="mx-4 mt-2 p-3 bg-destructive/10 border-destructive/30">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-destructive/20 rounded-lg">
            <Lock className="w-5 h-5 text-destructive" />
          </div>
          <div>
            <p className="font-semibold text-destructive text-sm">Período de teste expirado</p>
            <p className="text-xs text-muted-foreground">
              Entre em contato para ativar sua conta
            </p>
          </div>
        </div>
      </Card>
    );
  }

  if (daysRemaining !== null && daysRemaining <= 3) {
    return (
      <Card className="mx-4 mt-2 p-3 bg-warning/10 border-warning/30">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-warning/20 rounded-lg">
            <TriangleAlert className="w-5 h-5 text-warning" />
          </div>
          <div>
            <p className="font-semibold text-warning text-sm">
              {daysRemaining === 1 ? 'Último dia de teste!' : `${daysRemaining} dias restantes`}
            </p>
            <p className="text-xs text-muted-foreground">
              Entre em contato para continuar usando
            </p>
          </div>
        </div>
      </Card>
    );
  }

  if (daysRemaining !== null) {
    return (
      <Card className="mx-4 mt-2 p-3 bg-primary/10 border-primary/30">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/20 rounded-lg">
            <Clock className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-primary text-sm">
              Período de teste: {daysRemaining} dias restantes
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return null;
}

export function ExpiredOverlay() {
  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 flex items-center justify-center pointer-events-none">
      <div className="bg-card border rounded-xl p-6 shadow-lg max-w-sm mx-4 text-center pointer-events-auto">
        <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <Lock className="w-8 h-8 text-destructive" />
        </div>
        <h3 className="text-lg font-bold mb-2">Período de teste expirado</h3>
        <p className="text-muted-foreground text-sm mb-4">
          Seu período de teste de 7 dias terminou. Entre em contato para ativar sua conta e
          continuar usando todas as funcionalidades.
        </p>
        <p className="text-xs text-muted-foreground">
          Você ainda pode visualizar seus dados, mas não pode adicionar novas transações.
        </p>
      </div>
    </div>
  );
}
