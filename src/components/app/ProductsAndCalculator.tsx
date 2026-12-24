import React, { useMemo, useState } from 'react';
import { Calculator, DollarSign, Minus, Package, Percent, Plus, Sparkles, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { cn, formatBRL, formatPercent } from '../../lib/utils';
import type { Product } from '../../types/finance';
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from '../ui/primitives';
import { PRODUCTS_STORAGE_KEY } from './TransactionModal';

const parseNumberBR = (raw: string) => parseFloat(raw.replace(/\./g, '').replace(',', '.')) || 0;

export function ProductsTab({ onOpenCalculator }: { onOpenCalculator?: () => void }) {
  const [products, setProducts] = useLocalStorage<Product[]>(PRODUCTS_STORAGE_KEY, []);
  const [name, setName] = useState('');
  const [cost, setCost] = useState('');
  const [price, setPrice] = useState('');

  const sortedProducts = useMemo(
    () =>
      [...products].sort((a, b) =>
        a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' })
      ),
    [products]
  );

  const handleAdd = () => {
    if (!name.trim()) {
      toast.error('Informe o nome do produto');
      return;
    }
    const next = [
      ...products,
      {
        id: crypto.randomUUID(),
        name: name.trim(),
        cost: parseNumberBR(cost),
        price: parseNumberBR(price),
      },
    ].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }));
    setProducts(next);
    setName('');
    setCost('');
    setPrice('');
    toast.success('Produto adicionado');
  };

  const handleDelete = (id: string) => {
    setProducts(products.filter((p) => p.id !== id));
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-4 space-y-3">
          <Input
            placeholder="Nome do produto"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              inputMode="decimal"
              placeholder="Custo (R$)"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
            />
            <Input
              inputMode="decimal"
              placeholder="Venda (R$)"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>
          <Button className="w-full" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-2" />
            Adicionar produto
          </Button>
        </CardContent>
      </Card>

      {onOpenCalculator && (
        <Button variant="outline" className="w-full h-11 gap-2" onClick={onOpenCalculator}>
          <Calculator className="w-4 h-4 text-primary" />
          Abrir Calculadora de Lucro
        </Button>
      )}

      {sortedProducts.length === 0 ? (
        <div className="text-center text-muted-foreground py-10">
          <Package className="w-10 h-10 mx-auto mb-2 opacity-50" />
          Nenhum produto cadastrado
        </div>
      ) : (
        <div className="space-y-2">
          {sortedProducts.map((prod) => {
            const profit = prod.price - prod.cost;
            const margin = prod.price > 0 ? (profit / prod.price) * 100 : 0;
            return (
              <Card key={prod.id}>
                <CardContent className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground truncate">{prod.name}</p>
                    <p className="text-sm text-muted-foreground tabular-nums">
                      Custo: {formatBRL(prod.cost)} · Venda: {formatBRL(prod.price)}
                    </p>
                    <p
                      className={cn(
                        'text-sm font-medium tabular-nums',
                        profit >= 0 ? 'text-primary' : 'text-destructive'
                      )}
                    >
                      Lucro: {formatBRL(profit)} ({formatPercent(margin)})
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(prod.id)}
                    aria-label="Excluir"
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface CostRow {
  id: string;
  description: string;
  value: number;
}

const SUGGESTED_MARGINS = [30, 40, 50, 60] as const;

export function ProfitCalculatorTab({ onBack }: { onBack?: () => void }) {
  const [name, setName] = useState('');
  const [costs, setCosts] = useState<CostRow[]>([{ id: '1', description: '', value: 0 }]);
  const [units, setUnits] = useState(1);
  const [sellPrice, setSellPrice] = useState('');

  const safeUnits = units > 0 ? units : 1;
  const totalCost = costs.reduce((acc, item) => acc + item.value, 0);
  const unitCost = totalCost / safeUnits;
  const sellPriceNum = parseFloat(sellPrice) || 0;
  const profit = sellPriceNum - unitCost;
  const margin = sellPriceNum > 0 ? (profit / sellPriceNum) * 100 : 0;

  const addCostRow = () => {
    setCosts((prev) => [...prev, { id: crypto.randomUUID(), description: '', value: 0 }]);
  };

  const updateCostRow = (id: string, field: 'description' | 'value', val: string) => {
    setCosts((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        if (field === 'value') {
          const digits = val.replace(/\D/g, '');
          return { ...row, value: digits ? parseInt(digits, 10) / 100 : 0 };
        }
        return { ...row, description: val };
      })
    );
  };

  const removeCostRow = (id: string) => {
    if (costs.length === 1) return;
    setCosts((prev) => prev.filter((row) => row.id !== id));
  };

  const handleUnitsInput = (raw: string) => {
    const parsed = parseInt(raw.replace(/\D/g, ''), 10);
    setUnits(parsed > 0 ? parsed : 1);
  };

  const handleSellPriceChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits === '') {
      setSellPrice('');
      return;
    }
    setSellPrice((parseInt(digits, 10) / 100).toFixed(2));
  };

  const applySuggestedPrice = (targetMarginPct: number) => {
    if (unitCost <= 0) return;
    const suggested = unitCost / (1 - targetMarginPct / 100);
    setSellPrice(suggested.toFixed(2));
  };

  const clearAll = () => {
    setName('');
    setCosts([{ id: '1', description: '', value: 0 }]);
    setUnits(1);
    setSellPrice('');
  };

  return (
    <div className="space-y-4 stagger-children">
      {onBack && (
        <Button variant="ghost" size="sm" onClick={onBack}>
          ← Voltar para Produtos
        </Button>
      )}
      <Card>
        <CardContent className="p-4">
          <label className="block text-sm font-semibold text-muted-foreground mb-2">
            Nome do Produto/Serviço
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Coxinha, Bolo no pote, Corte de cabelo"
            className="h-12"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <span className="text-xl">📦</span>
            Custos
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {costs.map((row, idx) => (
            <div key={row.id} className="flex gap-2 items-center">
              <div className="flex-1 grid grid-cols-2 gap-2">
                <Input
                  value={row.description}
                  onChange={(e) => updateCostRow(row.id, 'description', e.target.value)}
                  placeholder={`Item ${idx + 1}`}
                  className="h-11"
                />
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-medium">
                    R$
                  </span>
                  <Input
                    type="text"
                    inputMode="numeric"
                    value={row.value > 0 ? row.value.toFixed(2).replace('.', ',') : ''}
                    onChange={(e) => updateCostRow(row.id, 'value', e.target.value)}
                    placeholder="0,00"
                    className="h-11 pl-10 tabular-nums"
                  />
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeCostRow(row.id)}
                disabled={costs.length === 1}
                className="text-muted-foreground hover:text-destructive shrink-0"
                aria-label="Remover custo"
              >
                <Trash2 className="w-5 h-5" />
              </Button>
            </div>
          ))}

          <Button variant="outline" onClick={addCostRow} className="w-full h-11 border-dashed">
            <Plus className="w-5 h-5" />
            <span>Adicionar custo</span>
          </Button>

          <div className="pt-3 border-t border-border space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-muted-foreground">Custo Total:</span>
              <span className="text-xl font-bold text-foreground tabular-nums">
                {formatBRL(totalCost)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-muted-foreground">Rendimento (unidades)</p>
                <p className="text-xs text-muted-foreground">Quantas unidades esses custos rendem</p>
              </div>
              <div className="flex items-center border-2 border-input bg-background rounded-xl h-11 shrink-0">
                <button
                  type="button"
                  onClick={() => setUnits((u) => (u > 1 ? u - 1 : 1))}
                  className="w-9 h-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                  aria-label="Diminuir unidades"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="text"
                  inputMode="numeric"
                  value={units}
                  onChange={(e) => handleUnitsInput(e.target.value)}
                  className="w-12 text-center font-bold text-sm bg-transparent outline-none tabular-nums"
                  aria-label="Quantidade de unidades"
                />
                <button
                  type="button"
                  onClick={() => setUnits((u) => u + 1)}
                  className="w-9 h-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                  aria-label="Aumentar unidades"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary/30 bg-accent/40">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Custo por unidade
              </p>
              <p className="text-3xl font-extrabold text-foreground tabular-nums">
                {formatBRL(unitCost)}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-card border border-border flex items-center justify-center shrink-0">
              <Package className="w-5 h-5 text-primary" />
            </div>
          </div>

          <div className="pt-3 border-t border-border/70">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground mb-2.5">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>Sugestão de Preço de Venda</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {SUGGESTED_MARGINS.map((pct) => {
                const suggested = unitCost > 0 ? unitCost / (1 - pct / 100) : 0;
                const isRecommended = pct === 50;
                const isSelected =
                  unitCost > 0 && sellPrice !== '' && Math.abs(sellPriceNum - suggested) < 0.01;
                return (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => applySuggestedPrice(pct)}
                    disabled={unitCost <= 0}
                    className={cn(
                      'rounded-xl border-2 p-3 text-left transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
                      isSelected
                        ? 'border-success bg-success-light'
                        : isRecommended
                          ? 'border-primary/50 bg-card hover:border-primary'
                          : 'border-border bg-card hover:border-primary/40'
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-muted-foreground">
                        Margem {formatPercent(pct)}
                      </span>
                      {isRecommended && (
                        <span className="text-[10px] font-bold text-primary">Ideal</span>
                      )}
                    </div>
                    <p className="text-lg font-bold text-foreground tabular-nums mt-0.5">
                      {formatBRL(suggested)}
                    </p>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Toque em uma sugestão para preencher o campo abaixo automaticamente.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <label className="block text-sm font-semibold text-muted-foreground mb-2">
            <span className="text-xl mr-2">💰</span>
            Preço de Venda (por unidade)
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold text-muted-foreground">
              R$
            </span>
            <Input
              type="text"
              inputMode="numeric"
              value={sellPrice ? sellPrice.replace('.', ',') : ''}
              onChange={(e) => handleSellPriceChange(e.target.value)}
              placeholder="0,00"
              className="h-14 pl-14 text-2xl font-bold tabular-nums"
            />
          </div>
        </CardContent>
      </Card>

      <Card
        className={cn(
          'overflow-hidden transition-all',
          sellPriceNum > 0
            ? profit > 0
              ? 'border-success'
              : profit < 0
                ? 'border-destructive'
                : ''
            : ''
        )}
      >
        <div
          className={cn(
            'p-4',
            sellPriceNum > 0
              ? profit > 0
                ? 'bg-success-light'
                : profit < 0
                  ? 'bg-destructive-light'
                  : 'bg-muted'
              : 'bg-muted'
          )}
        >
          <div className="text-center mb-4">
            <p className="text-sm font-semibold text-muted-foreground mb-1">Lucro por unidade</p>
            <p
              className={cn(
                'text-4xl font-extrabold tabular-nums',
                sellPriceNum > 0
                  ? profit > 0
                    ? 'text-success'
                    : profit < 0
                      ? 'text-destructive'
                      : 'text-muted-foreground'
                  : 'text-muted-foreground'
              )}
            >
              {sellPriceNum > 0 ? formatBRL(profit) : formatBRL(0)}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-card rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                <DollarSign className="w-4 h-4" />
                <span className="text-xs font-medium">Lucro em R$</span>
              </div>
              <p
                className={cn(
                  'text-xl font-bold tabular-nums',
                  sellPriceNum > 0
                    ? profit > 0
                      ? 'text-success'
                      : profit < 0
                        ? 'text-destructive'
                        : 'text-muted-foreground'
                    : 'text-muted-foreground'
                )}
              >
                {sellPriceNum > 0 ? (profit > 0 ? '+' : '') + formatBRL(profit) : formatBRL(0)}
              </p>
            </div>
            <div className="bg-card rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                <Percent className="w-4 h-4" />
                <span className="text-xs font-medium">Lucro em %</span>
              </div>
              <p
                className={cn(
                  'text-xl font-bold tabular-nums',
                  sellPriceNum > 0
                    ? margin > 0
                      ? 'text-success'
                      : margin < 0
                        ? 'text-destructive'
                        : 'text-muted-foreground'
                    : 'text-muted-foreground'
                )}
              >
                {sellPriceNum > 0
                  ? `${margin > 0 ? '+' : ''}${formatPercent(margin)}`
                  : formatPercent(0)}
              </p>
            </div>
          </div>
        </div>
      </Card>

      <Button variant="ghost" onClick={clearAll} className="w-full text-muted-foreground">
        Limpar tudo
      </Button>
    </div>
  );
}
