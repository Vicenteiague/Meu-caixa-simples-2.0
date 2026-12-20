import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Calendar as CalendarIcon,
  Flame,
  Package,
  Target,
  TrendingDown,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { endOfDay, endOfMonth, endOfWeek, format, parseISO, startOfDay, startOfMonth, startOfWeek } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { CATEGORY_LABELS, cn, formatBRL, formatPercent } from '../../lib/utils';
import type { PeriodSummary, Product, Transaction } from '../../types/finance';
import { Card, CardContent, CardHeader, CardTitle, SimpleCalendar } from '../ui/primitives';
import { PRODUCTS_STORAGE_KEY } from './TransactionModal';

const CHART_COLORS = {
  income: 'hsl(145, 65%, 42%)',
  expense: 'hsl(0, 72%, 51%)',
};

interface ProductStat {
  id: string;
  name: string;
  qty: number;
  sales: number;
  cost: number;
}

interface UnregisteredStat {
  qty: number;
  sales: number;
  names: string[];
}

function ProductsBreakdown({
  list,
  others,
  hasProducts,
  totalExpenses,
}: {
  list: ProductStat[];
  others: UnregisteredStat;
  hasProducts: boolean;
  totalExpenses: number;
}) {
  const totalSales = list.reduce((acc, item) => acc + item.sales, 0) + others.sales;
  const totalCost = list.reduce((acc, item) => acc + item.cost, 0);
  const totalProfit = totalSales - totalCost - totalExpenses;
  const margin = totalSales > 0 ? (totalProfit / totalSales) * 100 : 0;

  if (list.length === 0) {
    return (
      <Card className="p-5">
        <div className="text-center text-muted-foreground">
          <Package className="w-10 h-10 mx-auto mb-2 opacity-50" />
          <p className="font-medium text-foreground">
            {others.qty > 0
              ? `${others.qty} venda${others.qty > 1 ? 's' : ''} de produto sem cadastro no período (${formatBRL(others.sales)})`
              : 'Nenhuma venda de produto no período'}
          </p>
          <p className="text-sm mt-1">
            {hasProducts
              ? 'Ao registrar uma venda, escolha o produto vendido para acompanhar custo e lucro aqui.'
              : 'Cadastre seus produtos na aba Produtos para acompanhar custo, venda e lucro aqui.'}
          </p>
        </div>
      </Card>
    );
  }

  const best = list[0];
  const worst = list.length > 1 ? list[list.length - 1] : null;

  return (
    <div className="space-y-3">
      <div className={cn('grid gap-3', worst ? 'grid-cols-2' : 'grid-cols-1')}>
        <Card className="p-4 border-primary/30">
          <div className="flex items-center gap-2 mb-1">
            <Trophy className="w-4 h-4 text-primary" />
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Mais Vendido
            </p>
          </div>
          <p className="font-bold text-foreground truncate">{best.name}</p>
          <p className="text-sm text-muted-foreground">
            {best.qty} unidade{best.qty > 1 ? 's' : ''} vendida{best.qty > 1 ? 's' : ''}
          </p>
        </Card>

        {worst && (
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <Flame className="w-4 h-4 text-muted-foreground" />
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Menos Vendido
              </p>
            </div>
            <p className="font-bold text-foreground truncate">{worst.name}</p>
            <p className="text-sm text-muted-foreground">
              {worst.qty} unidade{worst.qty > 1 ? 's' : ''} vendida{worst.qty > 1 ? 's' : ''}
            </p>
          </Card>
        )}
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" />
            Produtos Vendidos
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {list.map((item) => {
              const profit = item.sales - item.cost;
              const pct = item.sales > 0 ? (profit / item.sales) * 100 : 0;
              return (
                <div key={item.id} className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-foreground truncate">{item.name}</p>
                    <span className="text-xs font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-full whitespace-nowrap">
                      {item.qty}x
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 mt-2 text-sm tabular-nums">
                    <p className="text-muted-foreground">
                      Vendas: <span className="font-semibold text-foreground">{formatBRL(item.sales)}</span>
                    </p>
                    <p className="text-muted-foreground">
                      Custo: <span className="font-semibold text-foreground">{formatBRL(item.cost)}</span>
                    </p>
                    <p className={cn('font-semibold', profit >= 0 ? 'text-success' : 'text-destructive')}>
                      Lucro: {formatBRL(profit)}
                    </p>
                    <p className={cn('font-semibold', profit >= 0 ? 'text-success' : 'text-destructive')}>
                      Margem: {formatPercent(pct)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-4 bg-muted/50 border-t border-border">
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm tabular-nums">
              <p className="text-muted-foreground">
                Faturamento: <span className="font-bold text-foreground">{formatBRL(totalSales)}</span>
              </p>
              <p className="text-muted-foreground">
                Custo total: <span className="font-bold text-foreground">{formatBRL(totalCost)}</span>
              </p>
              {totalExpenses > 0 && (
                <p className="text-muted-foreground col-span-2">
                  Despesas: <span className="font-bold text-destructive">{formatBRL(totalExpenses)}</span>
                </p>
              )}
              <p className={cn('font-bold', totalProfit >= 0 ? 'text-success' : 'text-destructive')}>
                Lucro: {formatBRL(totalProfit)}
              </p>
              <p className={cn('font-bold', totalProfit >= 0 ? 'text-success' : 'text-destructive')}>
                Margem: {formatPercent(margin)}
              </p>
            </div>
          </div>

          {others.qty > 0 && (
            <div className="p-4 border-t border-border text-sm">
              <p className="text-muted-foreground">
                <span className="font-semibold text-foreground">{others.qty}</span> venda
                {others.qty > 1 ? 's' : ''} sem produto cadastrado ({formatBRL(others.sales)})
                {others.names.length > 0
                  ? ` — ${others.names.slice(0, 3).join(', ')}${others.names.length > 3 ? '…' : ''}`
                  : ''}
              </p>
              {hasProducts && (
                <p className="text-xs text-muted-foreground mt-1">
                  Dica: escolha o produto ao registrar a venda para incluir o custo no lucro.
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

type ReportPeriod = 'daily' | 'weekly' | 'monthly' | 'custom';

export function ReportsTab({
  getDailySummary,
  getWeeklySummary,
  getMonthlySummary,
  getCustomSummary,
  getTransactionsByPeriod,
  monthlyGoal,
}: {
  getDailySummary: () => PeriodSummary;
  getWeeklySummary: () => PeriodSummary;
  getMonthlySummary: () => PeriodSummary;
  getCustomSummary: (start: Date, end: Date) => PeriodSummary;
  getTransactionsByPeriod: (start: Date, end: Date) => Transaction[];
  monthlyGoal: number;
}) {
  const [period, setPeriod] = useState<ReportPeriod>('daily');
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [pickingStart, setPickingStart] = useState(true);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [products] = useLocalStorage<Product[]>(PRODUCTS_STORAGE_KEY, []);

  const summary = useMemo(() => {
    switch (period) {
      case 'daily':
        return getDailySummary();
      case 'weekly':
        return getWeeklySummary();
      case 'monthly':
        return getMonthlySummary();
      case 'custom':
        return startDate && endDate
          ? getCustomSummary(startDate, endDate)
          : { totalIncome: 0, totalExpense: 0, profit: 0, balance: 0, transactionCount: 0 };
    }
  }, [period, startDate, endDate, getDailySummary, getWeeklySummary, getMonthlySummary, getCustomSummary]);

  const periodTransactions = useMemo(() => {
    if (period === 'custom') {
      return startDate && endDate ? getTransactionsByPeriod(startDate, endDate) : [];
    }
    const now = new Date();
    if (period === 'daily') return getTransactionsByPeriod(startOfDay(now), endOfDay(now));
    if (period === 'weekly') {
      return getTransactionsByPeriod(
        startOfWeek(now, { weekStartsOn: 0 }),
        endOfWeek(now, { weekStartsOn: 0 })
      );
    }
    return getTransactionsByPeriod(startOfMonth(now), endOfMonth(now));
  }, [period, startDate, endDate, getTransactionsByPeriod]);

  const normalizeText = (s?: string) =>
    (s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();

  const productReport = useMemo(() => {
    const productSales = periodTransactions.filter(
      (t) => t.type === 'income' && t.category === 'produto'
    );
    const map = new Map<string, ProductStat>();
    const others: UnregisteredStat = { qty: 0, sales: 0, names: [] };

    for (const tx of productSales) {
      const descNorm = normalizeText(tx.description);
      const matched = [...products]
        .sort((a, b) => b.name.length - a.name.length)
        .find((prod) => {
          const prodNorm = normalizeText(prod.name);
          return prodNorm.length > 0 && descNorm.length > 0 && (descNorm === prodNorm || descNorm.includes(prodNorm));
        });

      if (matched) {
        const entry = map.get(matched.id) || {
          id: matched.id,
          name: matched.name,
          qty: 0,
          sales: 0,
          cost: 0,
        };
        const qty = matched.price > 0 ? Math.max(1, Math.round(tx.amount / matched.price)) : 1;
        entry.qty += qty;
        entry.sales += tx.amount;
        entry.cost += matched.cost * qty;
        map.set(matched.id, entry);
      } else {
        others.qty += 1;
        others.sales += tx.amount;
        const cleanDesc = (tx.description || '').trim();
        if (cleanDesc && !others.names.includes(cleanDesc)) {
          others.names.push(cleanDesc);
        }
      }
    }

    return {
      list: Array.from(map.values()).sort((a, b) => b.qty - a.qty),
      others,
      totalTx: productSales.length,
      totalCost: Array.from(map.values()).reduce((acc, item) => acc + item.cost, 0),
    };
  }, [periodTransactions, products]);

  const netProfit = summary.totalIncome - productReport.totalCost - summary.totalExpense;
  const netMargin = summary.totalIncome > 0 ? (netProfit / summary.totalIncome) * 100 : 0;

  const customTx = useMemo(
    () => (period === 'custom' && startDate && endDate ? getTransactionsByPeriod(startDate, endDate) : []),
    [period, startDate, endDate, getTransactionsByPeriod]
  );

  const monthlySummary = getMonthlySummary();
  const goalPct = monthlyGoal > 0 ? (monthlySummary.totalIncome / monthlyGoal) * 100 : 0;

  const pieData = [
    { name: 'Faturamento', value: summary.totalIncome, color: CHART_COLORS.income },
    { name: 'Despesas', value: summary.totalExpense, color: CHART_COLORS.expense },
  ].filter((d) => d.value > 0);

  const periodLabels: Record<ReportPeriod, string> = {
    daily: 'Hoje',
    weekly: 'Esta Semana',
    monthly: 'Este Mês',
    custom:
      startDate && endDate
        ? `${format(startDate, 'dd/MM', { locale: ptBR })} - ${format(endDate, 'dd/MM', { locale: ptBR })}`
        : 'Período',
  };

  const handleSelectDate = (date: Date) => {
    if (pickingStart) {
      setStartDate(date);
      setEndDate(undefined);
      setPickingStart(false);
    } else {
      if (startDate && date < startDate) {
        setEndDate(startDate);
        setStartDate(date);
      } else {
        setEndDate(date);
      }
      setPickingStart(true);
      setCalendarOpen(false);
    }
  };

  const switchPeriod = (next: ReportPeriod) => {
    setPeriod(next);
    if (next !== 'custom') {
      setStartDate(undefined);
      setEndDate(undefined);
      setPickingStart(true);
      setCalendarOpen(false);
    } else {
      setCalendarOpen((open) => !open);
    }
  };

  return (
    <div className="space-y-4 stagger-children">
      <div className="relative">
        <div className="flex gap-2 bg-muted p-1 rounded-xl overflow-x-auto">
          {(['daily', 'weekly', 'monthly'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => switchPeriod(p)}
              className={cn(
                'flex-1 py-2.5 px-4 rounded-lg font-semibold text-sm transition-all whitespace-nowrap cursor-pointer',
                period === p
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {p === 'daily' ? 'Dia' : p === 'weekly' ? 'Semana' : 'Mês'}
            </button>
          ))}
          <button
            type="button"
            onClick={() => switchPeriod('custom')}
            className={cn(
              'flex items-center gap-1.5 py-2.5 px-4 rounded-lg font-semibold text-sm transition-all whitespace-nowrap cursor-pointer',
              period === 'custom'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <CalendarIcon className="w-4 h-4" />
            Período
          </button>
        </div>

        {calendarOpen && (
          <div className="absolute right-0 top-full mt-2 z-40 rounded-xl border bg-popover shadow-float">
            <div className="p-3 border-b">
              <p className="text-sm font-medium text-center">
                {pickingStart ? 'Selecione a data inicial' : 'Selecione a data final'}
              </p>
              {startDate && (
                <p className="text-xs text-muted-foreground text-center mt-1">
                  Início: {format(startDate, 'dd/MM/yyyy', { locale: ptBR })}
                  {endDate ? ` → Fim: ${format(endDate, 'dd/MM/yyyy', { locale: ptBR })}` : ''}
                </p>
              )}
            </div>
            <SimpleCalendar selected={pickingStart ? startDate : endDate} onSelect={handleSelectDate} />
          </div>
        )}
      </div>

      {period === 'custom' && startDate && endDate && (
        <div className="bg-primary/10 border border-primary/20 rounded-xl p-3 text-center">
          <p className="text-sm font-medium text-primary">
            {format(startDate, "dd 'de' MMMM", { locale: ptBR })} até{' '}
            {format(endDate, "dd 'de' MMMM", { locale: ptBR })}
          </p>
        </div>
      )}

      {period === 'custom' && (!startDate || !endDate) && (
        <Card className="p-6">
          <div className="text-center text-muted-foreground">
            <CalendarIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="font-medium">Selecione o período</p>
            <p className="text-sm mt-1">
              {startDate
                ? 'Agora escolha a data final'
                : 'Clique no botão "Período" para escolher a data inicial'}
            </p>
          </div>
        </Card>
      )}

      {(period !== 'custom' || (startDate && endDate)) && (
        <>
          <Card
            className={cn(
              'overflow-hidden',
              netProfit >= 0 ? 'border-success' : 'border-destructive'
            )}
          >
            <div className={cn('p-5', netProfit >= 0 ? 'gradient-success' : 'gradient-expense')}>
              <p className="text-sm font-medium text-primary-foreground/80 mb-1">
                Lucro {periodLabels[period]}
              </p>
              <p className="text-4xl font-extrabold text-primary-foreground flex items-center gap-2 tabular-nums">
                {netProfit >= 0 ? (
                  <TrendingUp className="w-8 h-8" />
                ) : (
                  <TrendingDown className="w-8 h-8" />
                )}
                {formatBRL(netProfit)}
              </p>
              <p className="text-sm font-medium text-primary-foreground/90 mt-1 tabular-nums">
                Margem: {formatPercent(netMargin)}
              </p>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Card className="p-4">
              <p className="text-xs text-muted-foreground font-medium mb-1">Faturamento</p>
              <p className="text-2xl font-bold text-success tabular-nums">
                {formatBRL(summary.totalIncome)}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground font-medium mb-1">Despesas</p>
              <p className="text-2xl font-bold text-destructive tabular-nums">
                {formatBRL(summary.totalExpense)}
              </p>
            </Card>
          </div>

          {(productReport.totalTx > 0 || products.length > 0) && period !== 'custom' && (
            <ProductsBreakdown
              list={productReport.list}
              others={productReport.others}
              hasProducts={products.length > 0}
              totalExpenses={summary.totalExpense}
            />
          )}

          {period === 'custom' && startDate && endDate && productReport.totalTx > 0 && (
            <ProductsBreakdown
              list={productReport.list}
              others={productReport.others}
              hasProducts={products.length > 0}
              totalExpenses={summary.totalExpense}
            />
          )}

          {pieData.length > 0 && (
            <Card>
              <CardHeader className="pb-0">
                <CardTitle className="text-lg">Distribuição</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                        strokeWidth={0}
                      >
                        {pieData.map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Legend
                        formatter={(value, entry) => (
                          <span className="text-sm font-medium text-foreground">
                            {value}: {formatBRL((entry.payload as { value: number }).value)}
                          </span>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}

          {period === 'custom' && customTx.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Transações do Período</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-border max-h-80 overflow-y-auto">
                  {customTx.map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between p-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            'w-10 h-10 rounded-full flex items-center justify-center',
                            tx.type === 'income' ? 'bg-success/10' : 'bg-destructive/10'
                          )}
                        >
                          {tx.type === 'income' ? (
                            <ArrowUpRight className="w-5 h-5 text-success" />
                          ) : (
                            <ArrowDownRight className="w-5 h-5 text-destructive" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-sm">
                            {CATEGORY_LABELS[tx.category] || tx.category}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {format(parseISO(tx.date), 'dd/MM/yyyy', { locale: ptBR })}
                            {tx.description ? ` • ${tx.description}` : ''}
                          </p>
                        </div>
                      </div>
                      <p
                        className={cn(
                          'font-bold tabular-nums',
                          tx.type === 'income' ? 'text-success' : 'text-destructive'
                        )}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatBRL(tx.amount)}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {period !== 'custom' && monthlyGoal > 0 && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
                    <Target className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-bold">Meta do Mês</p>
                    <p className="text-sm text-muted-foreground tabular-nums">
                      {formatBRL(monthlySummary.totalIncome)} de {formatBRL(monthlyGoal)}
                    </p>
                  </div>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-500',
                      goalPct >= 100 ? 'gradient-success' : 'gradient-primary'
                    )}
                    style={{ width: `${Math.min(goalPct, 100)}%` }}
                  />
                </div>
                <p className="text-right text-sm font-semibold mt-2 text-muted-foreground tabular-nums">
                  {formatPercent(goalPct)} alcançado
                </p>
              </CardContent>
            </Card>
          )}

          <Card className="p-4">
            <p className="text-center text-muted-foreground">
              <span className="font-bold text-foreground text-2xl tabular-nums">
                {summary.transactionCount}
              </span>{' '}
              movimentações {periodLabels[period].toLowerCase()}
            </p>
          </Card>
        </>
      )}
    </div>
  );
}
