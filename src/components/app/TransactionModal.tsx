import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Banknote,
  Check,
  ChevronDown,
  CreditCard,
  Minus,
  Package,
  Plus,
  QrCode,
  Search,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { cn } from '../../lib/utils';
import type { PaymentMethod, Product, Transaction, TransactionType } from '../../types/finance';
import { Button, Card, Input } from '../ui/primitives';

export const PRODUCTS_STORAGE_KEY = 'meu-caixa-products';

const INCOME_CATEGORIES = [
  { value: 'produto', label: 'Produto', emoji: '📦' },
  { value: 'servico', label: 'Serviço', emoji: '🔧' },
];

const EXPENSE_CATEGORIES = [
  { value: 'material', label: 'Material', emoji: '🛒' },
  { value: 'aluguel', label: 'Aluguel', emoji: '🏠' },
  { value: 'transporte', label: 'Transporte', emoji: '🚗' },
  { value: 'alimentacao', label: 'Alimentação', emoji: '🍔' },
  { value: 'outros', label: 'Outros', emoji: '📝' },
];

const PAYMENT_METHODS: Array<{ value: PaymentMethod; label: string; icon: React.ReactNode }> = [
  { value: 'dinheiro', label: 'Dinheiro', icon: <Banknote className="w-5 h-5" /> },
  { value: 'pix', label: 'Pix', icon: <QrCode className="w-5 h-5" /> },
  { value: 'debito', label: 'Débito', icon: <Smartphone className="w-5 h-5" /> },
  { value: 'credito', label: 'Crédito', icon: <CreditCard className="w-5 h-5" /> },
];

const formatCurrencySimple = (value: number) => `R$ ${value.toFixed(2).replace('.', ',')}`;

interface CartItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
}

export function TransactionModal({
  isOpen,
  type,
  onClose,
  onSubmit,
}: {
  isOpen: boolean;
  type: TransactionType;
  onClose: () => void;
  onSubmit: (tx: Omit<Transaction, 'id' | 'createdAt' | 'synced'>) => void;
}) {
  const isIncome = type === 'income';
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(isIncome ? 'produto' : 'material');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('dinheiro');
  const [description, setDescription] = useState('');
  const [products] = useLocalStorage<Product[]>(PRODUCTS_STORAGE_KEY, []);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [qty, setQty] = useState(1);
  const [cart, setCart] = useState<CartItem[]>([]);
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCategory(type === 'income' ? 'produto' : 'material');
    setAmount('');
    setPaymentMethod('dinheiro');
    setDescription('');
    setSelectedProductId('');
    setProductSearch('');
    setPickerOpen(false);
    setQty(1);
    setCart([]);
  }, [type, isOpen]);

  useEffect(() => {
    if (!pickerOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [pickerOpen]);

  const filteredProducts = useMemo(() => {
    const query = productSearch.trim().toLowerCase();
    const list = query
      ? products.filter((p) => p.name.toLowerCase().includes(query))
      : products;
    return [...list].sort((a, b) =>
      a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' })
    );
  }, [products, productSearch]);

  if (!isOpen) return null;

  const categories = isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const showProductsPicker = isIncome && category === 'produto';
  const selectedProduct = products.find((p) => p.id === selectedProductId);
  const cartTotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const effectiveTotal = cart.length > 0 ? cartTotal : parseFloat(amount || '0');

  const handleAmountChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits === '') {
      setAmount('');
      return;
    }
    setAmount((parseInt(digits, 10) / 100).toFixed(2));
  };

  const handleQtyInput = (raw: string) => {
    const parsed = parseInt(raw.replace(/\D/g, ''), 10);
    setQty(parsed > 0 ? parsed : 1);
  };

  const addToCart = () => {
    const found = products.find((p) => p.id === selectedProductId);
    if (!found) return;
    setCart((prev) =>
      prev.find((i) => i.productId === found.id)
        ? prev.map((i) => (i.productId === found.id ? { ...i, qty: i.qty + qty } : i))
        : [...prev, { productId: found.id, name: found.name, price: found.price, qty }]
    );
    setSelectedProductId('');
    setProductSearch('');
    setPickerOpen(false);
    setQty(1);
  };

  const updateCartItemQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleSubmit = () => {
    if (effectiveTotal <= 0) return;

    if (cart.length > 0) {
      cart.forEach((item) => {
        const extra = description.trim();
        onSubmit({
          type,
          amount: item.price * item.qty,
          category,
          paymentMethod: isIncome ? paymentMethod : undefined,
          description: [`${item.qty}x ${item.name}`, extra].filter(Boolean).join(' - '),
          date: new Date().toISOString(),
        });
      });
    } else {
      onSubmit({
        type,
        amount: parseFloat(amount),
        category,
        paymentMethod: isIncome ? paymentMethod : undefined,
        description: description.trim() || undefined,
        date: new Date().toISOString(),
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 backdrop-blur-sm animate-scale-in">
      <Card className="w-full max-w-lg rounded-b-none rounded-t-3xl animate-slide-up max-h-[92vh] overflow-y-auto">
        <div
          className={cn(
            'p-4 rounded-t-3xl flex items-center justify-between sticky top-0 z-20',
            isIncome ? 'gradient-success' : 'gradient-expense'
          )}
        >
          <h2 className="text-xl font-bold text-primary-foreground">
            {isIncome ? '💰 Nova Venda' : '💸 Nova Despesa'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-primary-foreground/20 flex items-center justify-center hover:bg-primary-foreground/30 transition-colors cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-6 h-6 text-primary-foreground" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {cart.length > 0 ? (
            <div className="rounded-xl border-2 border-success bg-success-light p-4 text-center">
              <p className="text-sm font-semibold text-muted-foreground">Total da venda</p>
              <p className="text-3xl font-bold text-success">{formatCurrencySimple(cartTotal)}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Valor calculado pelos produtos adicionados
              </p>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-semibold text-muted-foreground mb-2">Valor</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-muted-foreground">
                  R$
                </span>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={amount}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  placeholder="0,00"
                  className="h-16 pl-14 text-3xl font-bold text-center"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-muted-foreground mb-2">
              Categoria
            </label>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategory(cat.value)}
                  className={cn(
                    'p-3 rounded-xl border-2 transition-all duration-200 flex items-center gap-2 cursor-pointer',
                    category === cat.value
                      ? isIncome
                        ? 'border-success bg-success-light'
                        : 'border-destructive bg-destructive-light'
                      : 'border-border hover:border-muted-foreground'
                  )}
                >
                  <span className="text-xl">{cat.emoji}</span>
                  <span className="font-semibold">{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {isIncome && (
            <div>
              <label className="block text-sm font-semibold text-muted-foreground mb-2">
                Forma de Pagamento
              </label>
              <div className="grid grid-cols-4 gap-2">
                {PAYMENT_METHODS.map((pm) => (
                  <button
                    key={pm.value}
                    type="button"
                    onClick={() => setPaymentMethod(pm.value)}
                    className={cn(
                      'p-3 rounded-xl border-2 transition-all duration-200 flex flex-col items-center gap-1 cursor-pointer',
                      paymentMethod === pm.value
                        ? 'border-success bg-success-light text-success'
                        : 'border-border hover:border-muted-foreground text-muted-foreground'
                    )}
                  >
                    {pm.icon}
                    <span className="text-xs font-semibold">{pm.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {showProductsPicker && (
            <div className="space-y-3" ref={pickerRef}>
              <label className="block text-sm font-semibold text-muted-foreground">
                <Package className="w-4 h-4 inline mr-1.5" />
                Produtos vendidos (com quantidade)
              </label>

              <div className="flex gap-2 items-stretch">
                <button
                  type="button"
                  onClick={() => setPickerOpen((prev) => !prev)}
                  className={cn(
                    'h-12 min-w-0 flex-1 rounded-xl border-2 border-input bg-background px-3 text-sm flex items-center justify-between gap-2 text-left transition-colors cursor-pointer',
                    pickerOpen && 'border-primary ring-2 ring-ring/20'
                  )}
                  aria-expanded={pickerOpen}
                  aria-label="Procurar produto cadastrado"
                >
                  <span
                    className={cn(
                      'truncate',
                      selectedProduct ? 'text-foreground font-semibold' : 'text-foreground/80'
                    )}
                  >
                    {selectedProduct
                      ? `${selectedProduct.name} — ${
                          selectedProduct.price > 0
                            ? formatCurrencySimple(selectedProduct.price)
                            : 'sem preço'
                        }`
                      : 'Escolha o produto'}
                  </span>
                  <ChevronDown
                    className={cn(
                      'w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200',
                      pickerOpen && 'rotate-180'
                    )}
                  />
                </button>

                <div className="flex items-center border-2 border-input bg-background rounded-xl h-12 shrink-0">
                  <button
                    type="button"
                    onClick={() => setQty((q) => (q > 1 ? q - 1 : 1))}
                    className="w-9 h-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                    aria-label="Diminuir quantidade"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={qty}
                    onChange={(e) => handleQtyInput(e.target.value)}
                    className="w-9 text-center font-bold text-sm bg-transparent outline-none tabular-nums"
                    aria-label="Quantidade"
                  />
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="w-9 h-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                    aria-label="Aumentar quantidade"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <Button
                  type="button"
                  size="icon"
                  className="h-12 w-12 rounded-xl shrink-0"
                  onClick={addToCart}
                  disabled={!selectedProductId}
                  aria-label="Adicionar produto à venda"
                >
                  <Plus className="w-5 h-5" />
                </Button>
              </div>

              {pickerOpen && (
                <div className="rounded-xl border-2 border-border bg-card shadow-float p-2.5 space-y-2 animate-scale-in">
                  <div className="relative">
                    <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Procurar produto cadastrado..."
                      autoFocus
                      className="w-full h-10 rounded-lg border border-input bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
                    />
                  </div>

                  {products.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-4 px-2">
                      Nenhum produto cadastrado ainda. Cadastre na aba Produtos para selecionar aqui.
                    </p>
                  ) : filteredProducts.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-4 px-2">
                      Nenhum produto encontrado para &ldquo;{productSearch}&rdquo;.
                    </p>
                  ) : (
                    <div className="max-h-44 overflow-y-auto divide-y divide-border/60">
                      {filteredProducts.map((prod) => {
                        const isSelected = prod.id === selectedProductId;
                        return (
                          <button
                            key={prod.id}
                            type="button"
                            onClick={() => {
                              setSelectedProductId(prod.id);
                              setPickerOpen(false);
                            }}
                            className={cn(
                              'w-full px-3 py-2.5 text-left flex items-center justify-between gap-2 rounded-lg transition-colors cursor-pointer',
                              isSelected ? 'bg-success-light text-success' : 'hover:bg-muted/70'
                            )}
                          >
                            <span className="text-sm font-medium truncate">{prod.name}</span>
                            <span className="text-xs font-bold tabular-nums shrink-0 text-muted-foreground">
                              {prod.price > 0 ? formatCurrencySimple(prod.price) : 'sem preço'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {cart.length > 0 && (
                <div className="space-y-2">
                  {cart.map((item) => (
                    <div
                      key={item.productId}
                      className="flex items-center justify-between gap-2 p-3 rounded-xl border-2 border-border"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-sm text-foreground truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-muted-foreground tabular-nums">
                          {formatCurrencySimple(item.price)} cada ·{' '}
                          <span className="font-semibold text-foreground">
                            {formatCurrencySimple(item.price * item.qty)}
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="flex items-center border border-input rounded-lg h-8">
                          <button
                            type="button"
                            onClick={() => updateCartItemQty(item.productId, -1)}
                            className="w-7 h-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                            aria-label="Diminuir quantidade do item"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartItemQty(item.productId, 1)}
                            className="w-7 h-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                            aria-label="Aumentar quantidade do item"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-destructive hover:bg-destructive/10 cursor-pointer"
                          aria-label="Remover produto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-muted-foreground mb-2">
              Observação (opcional)
            </label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={isIncome ? 'Ex: Venda para João' : 'Ex: Pagamento do fornecedor'}
              className="h-12"
            />
          </div>

          <Button
            onClick={handleSubmit}
            variant={isIncome ? 'success' : 'destructive'}
            size="xl"
            className="w-full"
            disabled={effectiveTotal <= 0}
          >
            <Check className="w-6 h-6" />
            <span>Registrar {isIncome ? 'Venda' : 'Despesa'}</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
