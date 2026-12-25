import type { Product, Transaction } from '../types/finance';

export interface ProductProfitStat {
  id: string;
  name: string;
  qty: number;
  sales: number;
  cost: number;
  hasCost: boolean;
}

export interface UnregisteredSalesStat {
  qty: number;
  sales: number;
  names: string[];
}

export interface SalesProfitAnalysis {
  totalIncome: number;
  totalExpense: number;
  costedSales: number;
  totalCost: number;
  costedCount: number;
  uncostedSales: number;
  uncostedCount: number;
  allUncosted: boolean;
  hasUncostedSales: boolean;
  hasCostedSales: boolean;
  knownProfit: number;
  knownMargin: number | null;
  productStats: ProductProfitStat[];
  unregisteredProducts: UnregisteredSalesStat;
  productSalesCount: number;
}

export function normalizeProductName(value?: string): string {
  return (value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function extractQtyFromDescription(description?: string): number | null {
  if (!description) return null;
  const match = description.trim().match(/^(\d+)\s*x\s+/i);
  if (!match) return null;
  const parsed = parseInt(match[1], 10);
  return parsed > 0 ? parsed : null;
}

export function matchTransactionToProduct(
  tx: Transaction,
  sortedProducts: Product[]
): Product | undefined {
  const descNorm = normalizeProductName(tx.description);
  if (!descNorm) return undefined;
  return sortedProducts.find((prod) => {
    const prodNorm = normalizeProductName(prod.name);
    return (
      prodNorm.length > 0 &&
      (descNorm === prodNorm || descNorm.includes(prodNorm))
    );
  });
}

export function calculateSalesProfit(
  transactions: Transaction[],
  products: Product[]
): SalesProfitAnalysis {
  const sortedByLength = [...products].sort(
    (a, b) => b.name.length - a.name.length
  );

  let totalIncome = 0;
  let totalExpense = 0;
  let costedSales = 0;
  let totalCost = 0;
  let costedCount = 0;
  let uncostedSales = 0;
  let uncostedCount = 0;
  let productSalesCount = 0;

  const productMap = new Map<string, ProductProfitStat>();
  const unregisteredProducts: UnregisteredSalesStat = {
    qty: 0,
    sales: 0,
    names: [],
  };

  for (const tx of transactions) {
    if (tx.type === 'expense') {
      totalExpense += tx.amount;
      continue;
    }

    totalIncome += tx.amount;
    const isProductSale = tx.category === 'produto';
    if (isProductSale) {
      productSalesCount += 1;
    }

    const matched = matchTransactionToProduct(tx, sortedByLength);
    if (matched) {
      const explicitQty = extractQtyFromDescription(tx.description);
      const qty =
        explicitQty ??
        (matched.price > 0
          ? Math.max(1, Math.round(tx.amount / matched.price))
          : 1);

      const hasCost = matched.cost > 0;
      const entry = productMap.get(matched.id) || {
        id: matched.id,
        name: matched.name,
        qty: 0,
        sales: 0,
        cost: 0,
        hasCost,
      };
      entry.qty += qty;
      entry.sales += tx.amount;
      entry.cost += matched.cost * qty;
      entry.hasCost = entry.hasCost || hasCost;
      productMap.set(matched.id, entry);

      if (hasCost) {
        costedSales += tx.amount;
        totalCost += matched.cost * qty;
        costedCount += 1;
      } else {
        uncostedSales += tx.amount;
        uncostedCount += 1;
      }
    } else {
      uncostedSales += tx.amount;
      uncostedCount += 1;

      if (isProductSale) {
        unregisteredProducts.qty += 1;
        unregisteredProducts.sales += tx.amount;
        const cleanDesc = (tx.description || '').trim();
        if (cleanDesc && !unregisteredProducts.names.includes(cleanDesc)) {
          unregisteredProducts.names.push(cleanDesc);
        }
      }
    }
  }

  const allUncosted =
    totalIncome > 0 && costedCount === 0 && uncostedCount > 0;
  const hasUncostedSales = uncostedCount > 0;
  const hasCostedSales = costedCount > 0;

  const knownProfit = allUncosted
    ? 0
    : costedSales - totalCost - totalExpense;
  const knownMargin =
    !allUncosted && costedSales > 0
      ? (knownProfit / costedSales) * 100
      : null;

  return {
    totalIncome,
    totalExpense,
    costedSales,
    totalCost,
    costedCount,
    uncostedSales,
    uncostedCount,
    allUncosted,
    hasUncostedSales,
    hasCostedSales,
    knownProfit,
    knownMargin,
    productStats: Array.from(productMap.values()).sort((a, b) => b.qty - a.qty),
    unregisteredProducts,
    productSalesCount,
  };
}
