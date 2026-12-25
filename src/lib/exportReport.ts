import { jsPDF } from 'jspdf';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { SalesProfitAnalysis } from './profit';
import { CATEGORY_LABELS, formatBRL, formatPercent } from './utils';
import type { PeriodSummary, Transaction } from '../types/finance';

export interface ReportExportInput {
  businessName: string;
  periodLabel: string;
  fileSlug: string;
  summary: PeriodSummary;
  profitAnalysis: SalesProfitAnalysis;
  transactions: Transaction[];
}

const PAYMENT_LABELS: Record<string, string> = {
  dinheiro: 'Dinheiro',
  pix: 'Pix',
  debito: 'Débito',
  credito: 'Crédito',
};

function sanitizeFileSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\-_]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'periodo';
}

function getProfitText(analysis: SalesProfitAnalysis): string {
  if (analysis.allUncosted) return 'Sem custo informado';
  return formatBRL(analysis.knownProfit);
}

function getMarginText(analysis: SalesProfitAnalysis): string {
  if (analysis.allUncosted || analysis.knownMargin === null) return '—';
  return formatPercent(analysis.knownMargin);
}

function getMovementsLabel(count: number): string {
  return `${count} ${count === 1 ? 'movimentação' : 'movimentações'}`;
}

export function buildReportText(input: ReportExportInput): string {
  const { businessName, periodLabel, summary, profitAnalysis, transactions } = input;
  const generatedAt = format(new Date(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
  const divider = '========================================';
  const subDivider = '----------------------------------------';

  const lines: string[] = [
    divider,
    'MEU CAIXA SIMPLES - RELATÓRIO FINANCEIRO',
    divider,
    `Negócio: ${businessName || 'Meu Caixa Simples'}`,
    `Período: ${periodLabel}`,
    `Gerado em: ${generatedAt}`,
    '',
    'RESUMO DO PERÍODO',
    subDivider,
    `Faturamento:        ${formatBRL(summary.totalIncome)}`,
    `Despesas:           ${formatBRL(summary.totalExpense)}`,
    `Custo dos Produtos: ${formatBRL(profitAnalysis.totalCost)} (custo registrado)`,
    `Lucro:              ${getProfitText(profitAnalysis)}`,
    `Margem:             ${getMarginText(profitAnalysis)}`,
    `Total de registros: ${getMovementsLabel(summary.transactionCount)}`,
  ];

  if (profitAnalysis.hasUncostedSales) {
    lines.push(
      `Observação: ${profitAnalysis.uncostedCount === 1
        ? `1 venda sem custo informado (${formatBRL(profitAnalysis.uncostedSales)}) não entrou no lucro.`
        : `${profitAnalysis.uncostedCount} vendas sem custo informado (${formatBRL(profitAnalysis.uncostedSales)}) não entraram no lucro.`}`
    );
  }

  if (profitAnalysis.productStats.length > 0) {
    lines.push('', 'PRODUTOS VENDIDOS', subDivider);
    profitAnalysis.productStats.forEach((item) => {
      const itemProfit = item.sales - item.cost;
      const itemMargin = item.sales > 0 ? (itemProfit / item.sales) * 100 : 0;
      lines.push(`${item.qty}x ${item.name}`);
      lines.push(
        `   Vendas: ${formatBRL(item.sales)} | Custo: ${item.hasCost ? formatBRL(item.cost) : 'não informado'}`
      );
      if (item.hasCost) {
        lines.push(
          `   Lucro: ${formatBRL(itemProfit)} | Margem: ${formatPercent(itemMargin)}`
        );
      } else {
        lines.push('   Lucro: sem custo informado');
      }
    });
  }

  if (profitAnalysis.unregisteredProducts.qty > 0) {
    const others = profitAnalysis.unregisteredProducts;
    lines.push(
      '',
      `Vendas sem produto cadastrado: ${others.qty} (${formatBRL(others.sales)})` +
        (others.names.length > 0 ? ` — ${others.names.slice(0, 5).join(', ')}` : '')
    );
  }

  lines.push('', 'MOVIMENTAÇÕES', subDivider);
  if (transactions.length === 0) {
    lines.push('Nenhuma movimentação no período.');
  } else {
    const sorted = [...transactions].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    sorted.forEach((tx) => {
      const dateStr = format(parseISO(tx.date), 'dd/MM/yyyy HH:mm', { locale: ptBR });
      const kind = tx.type === 'income' ? 'VENDA' : 'DESPESA';
      const category = CATEGORY_LABELS[tx.category] || tx.category;
      const payment = tx.paymentMethod ? ` | ${PAYMENT_LABELS[tx.paymentMethod] || tx.paymentMethod}` : '';
      const sign = tx.type === 'income' ? '+' : '-';
      const desc = tx.description ? ` — ${tx.description}` : '';
      lines.push(`[${dateStr}] ${kind} (${category}${payment}): ${sign}${formatBRL(tx.amount)}${desc}`);
    });
  }

  lines.push('', divider, 'Gerado por Meu Caixa Simples', divider);
  return lines.join('\n');
}

export function exportReportAsTxt(input: ReportExportInput): string {
  const content = buildReportText(input);
  const filename = `relatorio-${sanitizeFileSlug(input.fileSlug)}.txt`;
  const blob = new Blob(['\uFEFF' + content], { type: 'text/plain;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return filename;
}

export function exportReportAsPdf(input: ReportExportInput): string {
  const { businessName, periodLabel, summary, profitAnalysis, transactions } = input;
  const filename = `relatorio-${sanitizeFileSlug(input.fileSlug)}.pdf`;
  const generatedAt = format(new Date(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 18) {
      doc.addPage();
      y = 18;
    }
  };

  // Header band matching app identity
  doc.setFillColor(15, 47, 41); // #0F2F29
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(234, 223, 175); // #EADFAF
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('MEU CAIXA SIMPLES', margin, 11);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('Relatório Financeiro', margin, 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(239, 252, 250);
  const businessLine = `${businessName || 'Meu Caixa Simples'}  •  ${periodLabel}`;
  doc.text(doc.splitTextToSize(businessLine, contentWidth)[0], margin, 27);

  y = 42;

  // Summary cards (2x2 grid)
  const cardGap = 4;
  const cardW = (contentWidth - cardGap) / 2;
  const cardH = 19;

  const drawSummaryBox = (
    x: number,
    top: number,
    label: string,
    value: string,
    color: [number, number, number],
    subtitle?: string
  ) => {
    doc.setFillColor(246, 250, 249);
    doc.setDrawColor(214, 226, 224);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, top, cardW, cardH, 2.5, 2.5, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(79, 108, 115);
    doc.text(label, x + 4, top + 6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(color[0], color[1], color[2]);
    doc.text(value, x + 4, top + 13);

    if (subtitle) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      doc.setTextColor(100, 120, 125);
      doc.text(subtitle, x + 4, top + 17);
    }
  };

  drawSummaryBox(margin, y, 'Faturamento', formatBRL(summary.totalIncome), [33, 107, 80]);
  drawSummaryBox(
    margin + cardW + cardGap,
    y,
    'Despesas',
    formatBRL(summary.totalExpense),
    [209, 44, 44]
  );
  y += cardH + cardGap;

  drawSummaryBox(
    margin,
    y,
    'Custo dos Produtos',
    formatBRL(profitAnalysis.totalCost),
    [180, 83, 9],
    'Custo registrado'
  );
  drawSummaryBox(
    margin + cardW + cardGap,
    y,
    'Lucro do Período',
    getProfitText(profitAnalysis),
    profitAnalysis.allUncosted
      ? [180, 83, 9]
      : profitAnalysis.knownProfit >= 0
        ? [33, 107, 80]
        : [209, 44, 44],
    `Margem: ${getMarginText(profitAnalysis)}`
  );
  y += cardH + 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(79, 108, 115);
  doc.text(`Total: ${getMovementsLabel(summary.transactionCount)}`, margin, y);
  y += 5;

  if (profitAnalysis.hasUncostedSales) {
    const note =
      profitAnalysis.uncostedCount === 1
        ? `Obs.: 1 venda sem custo informado (${formatBRL(profitAnalysis.uncostedSales)}) não entrou no lucro.`
        : `Obs.: ${profitAnalysis.uncostedCount} vendas sem custo informado (${formatBRL(profitAnalysis.uncostedSales)}) não entraram no lucro.`;
    const noteLines = doc.splitTextToSize(note, contentWidth);
    doc.setFontSize(8.2);
    doc.setTextColor(146, 64, 14);
    doc.text(noteLines, margin, y);
    y += noteLines.length * 4 + 2;
  }

  // Products section
  if (profitAnalysis.productStats.length > 0) {
    y += 4;
    ensureSpace(20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(8, 25, 33);
    doc.text('Produtos Vendidos', margin, y);
    y += 4;

    // Table header
    doc.setFillColor(235, 243, 241);
    doc.rect(margin, y, contentWidth, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(15, 47, 41);
    doc.text('Produto', margin + 2, y + 4.8);
    doc.text('Qtd', margin + 78, y + 4.8, { align: 'right' });
    doc.text('Vendas', margin + 106, y + 4.8, { align: 'right' });
    doc.text('Custo', margin + 134, y + 4.8, { align: 'right' });
    doc.text('Lucro', margin + 162, y + 4.8, { align: 'right' });
    doc.text('Margem', margin + contentWidth - 2, y + 4.8, { align: 'right' });
    y += 8.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    profitAnalysis.productStats.forEach((item) => {
      ensureSpace(7);
      const itemProfit = item.sales - item.cost;
      const itemMargin = item.sales > 0 ? (itemProfit / item.sales) * 100 : 0;
      const safeName = doc.splitTextToSize(item.name, 68)[0];

      doc.setTextColor(25, 38, 44);
      doc.text(safeName, margin + 2, y + 3.2);
      doc.text(`${item.qty}x`, margin + 78, y + 3.2, { align: 'right' });
      doc.text(formatBRL(item.sales), margin + 106, y + 3.2, { align: 'right' });
      doc.text(item.hasCost ? formatBRL(item.cost) : '—', margin + 134, y + 3.2, { align: 'right' });
      if (item.hasCost) {
        doc.setTextColor(itemProfit >= 0 ? 33 : 209, itemProfit >= 0 ? 107 : 44, itemProfit >= 0 ? 80 : 44);
        doc.text(formatBRL(itemProfit), margin + 162, y + 3.2, { align: 'right' });
        doc.text(formatPercent(itemMargin), margin + contentWidth - 2, y + 3.2, { align: 'right' });
      } else {
        doc.setTextColor(146, 64, 14);
        doc.text('Sem custo', margin + contentWidth - 2, y + 3.2, { align: 'right' });
      }

      doc.setDrawColor(232, 238, 237);
      doc.setLineWidth(0.2);
      doc.line(margin, y + 5.2, margin + contentWidth, y + 5.2);
      y += 6.5;
    });
  }

  // Movements section
  y += 6;
  ensureSpace(20);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(8, 25, 33);
  doc.text('Movimentações', margin, y);
  y += 4;

  if (transactions.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 120, 125);
    doc.text('Nenhuma movimentação registrada neste período.', margin, y + 4);
  } else {
    doc.setFillColor(235, 243, 241);
    doc.rect(margin, y, contentWidth, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(15, 47, 41);
    doc.text('Data', margin + 2, y + 4.8);
    doc.text('Tipo', margin + 32, y + 4.8);
    doc.text('Categoria / Descrição', margin + 52, y + 4.8);
    doc.text('Valor', margin + contentWidth - 2, y + 4.8, { align: 'right' });
    y += 8.5;

    const sorted = [...transactions].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    sorted.forEach((tx) => {
      const dateStr = format(parseISO(tx.date), 'dd/MM/yy HH:mm', { locale: ptBR });
      const kind = tx.type === 'income' ? 'Venda' : 'Despesa';
      const category = CATEGORY_LABELS[tx.category] || tx.category;
      const payment = tx.paymentMethod ? ` (${PAYMENT_LABELS[tx.paymentMethod] || tx.paymentMethod})` : '';
      const fullDesc = [category + payment, tx.description].filter(Boolean).join(' - ');
      const descLines = doc.splitTextToSize(fullDesc, 96);
      const rowHeight = Math.max(6, descLines.length * 3.8 + 2.2);

      ensureSpace(rowHeight + 1);

      doc.setTextColor(79, 108, 115);
      doc.text(dateStr, margin + 2, y + 3.4);

      if (tx.type === 'income') {
        doc.setTextColor(33, 107, 80);
      } else {
        doc.setTextColor(209, 44, 44);
      }
      doc.text(kind, margin + 32, y + 3.4);

      doc.setTextColor(25, 38, 44);
      doc.text(descLines, margin + 52, y + 3.4);

      doc.setFont('helvetica', 'bold');
      if (tx.type === 'income') {
        doc.setTextColor(33, 107, 80);
      } else {
        doc.setTextColor(209, 44, 44);
      }
      doc.text(
        `${tx.type === 'income' ? '+' : '-'}${formatBRL(tx.amount)}`,
        margin + contentWidth - 2,
        y + 3.4,
        { align: 'right' }
      );
      doc.setFont('helvetica', 'normal');

      doc.setDrawColor(232, 238, 237);
      doc.setLineWidth(0.2);
      doc.line(margin, y + rowHeight - 0.6, margin + contentWidth, y + rowHeight - 0.6);
      y += rowHeight;
    });
  }

  // Footers across all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(220, 230, 228);
    doc.setLineWidth(0.2);
    doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(120, 138, 142);
    doc.text(`Gerado em ${generatedAt} • Meu Caixa Simples`, margin, pageHeight - 8.5);
    doc.text(`Página ${p} de ${totalPages}`, pageWidth - margin, pageHeight - 8.5, {
      align: 'right',
    });
  }

  doc.save(filename);
  return filename;
}
