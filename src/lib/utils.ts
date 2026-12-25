import { twMerge } from 'tailwind-merge';

export function cn(...inputs: Array<string | undefined | null | false>): string {
  return twMerge(inputs.filter(Boolean).join(' '));
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1).replace('.', ',')}%`;
}

export const WHATSAPP_SUPPORT_URL =
  'https://wa.me/5567993174612?text=' +
  encodeURIComponent('Olá! Preciso de ajuda com o Meu Caixa Simples.');

export const WHATSAPP_URL = WHATSAPP_SUPPORT_URL;

export const START_FREE_URL = 'https://meucaixasimples.biositesai.workers.dev';

export const CATEGORY_LABELS: Record<string, string> = {
  produto: 'Produto',
  servico: 'Serviço',
  aluguel: 'Aluguel',
  material: 'Material',
  transporte: 'Transporte',
  alimentacao: 'Alimentação',
  pix: 'Pix',
  outros: 'Outros',
};
