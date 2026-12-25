import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calculator,
  Check,
  Cloud,
  History,
  MessageCircle,
  Package,
  PieChart,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Button, Card, CardContent } from '../components/ui/primitives';
import { WHATSAPP_SUPPORT_URL } from '../lib/utils';

const INCLUDED_FEATURES = [
  {
    icon: Zap,
    label: 'Vendas e despesas com 1 toque',
  },
  {
    icon: Package,
    label: 'Produtos com custo e margem',
  },
  {
    icon: Calculator,
    label: 'Calculadora de preço',
  },
  {
    icon: PieChart,
    label: 'Relatórios de lucro',
  },
  {
    icon: History,
    label: 'Histórico completo e backup',
  },
];

export default function PlansPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen site-luxury-bg flex flex-col">
      <header className="sticky top-0 z-40 bg-[#081921]/80 backdrop-blur-xl border-b border-[#BCA774]/15 safe-top">
        <div className="flex items-center gap-3 px-4 h-14 max-w-lg mx-auto">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-xl bg-[#0F2F29]/70 border border-[#BCA774]/30 text-[#EADFAF] flex items-center justify-center hover:bg-[#216B50]/60 transition-colors cursor-pointer"
            aria-label="Voltar"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-bold text-lg text-white">Planos</h1>
        </div>
      </header>

      <main className="flex-1 px-4 py-6 max-w-lg mx-auto w-full space-y-5">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7BC22]/15 border border-[#F7BC22]/40 text-[#EADFAF] text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-[#F7BC22]" />
            Promoção de lançamento
          </div>
          <h2 className="text-3xl font-display font-bold text-white leading-tight">
            Meu Caixa <span className="text-[#EADFAF]">Simples</span>
          </h2>
          <p className="text-sm text-[#EFFCFA]/80">
            Comece com 7 dias grátis, sem cartão de crédito.
          </p>
        </div>

        <Card className="bg-[#081921]/85 border border-[#BCA774]/45 text-white backdrop-blur-xl shadow-[0_24px_60px_rgba(8,25,33,0.7)] overflow-hidden">
          <div className="bg-gradient-to-r from-[#216B50] to-[#0F2F29] px-6 py-5 border-b border-[#BCA774]/30 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-[#EADFAF] mb-1">
              7 dias grátis, sem cartão de crédito
            </p>
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-sm font-semibold text-[#EFFCFA]/80">Depois</span>
              <span className="text-4xl font-extrabold text-white tabular-nums">
                R$ 29,90
              </span>
              <span className="text-sm font-semibold text-[#EFFCFA]/80">/mês</span>
            </div>
            <p className="text-xs text-[#EFFCFA]/80 mt-1.5">
              Cancele quando quiser
            </p>
          </div>

          <CardContent className="p-6 space-y-6">
            <div>
              <h3 className="text-sm font-bold text-[#EADFAF] uppercase tracking-wide mb-3">
                O que está incluído
              </h3>
              <ul className="space-y-3">
                {INCLUDED_FEATURES.map(({ icon: Icon, label }) => (
                  <li key={label} className="flex items-center gap-3 text-sm text-[#EFFCFA]">
                    <div className="w-7 h-7 rounded-lg bg-[#216B50]/35 border border-[#216B50]/60 flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4 text-[#EADFAF]" />
                    </div>
                    <Icon className="w-4 h-4 text-[#EADFAF]/80 shrink-0" />
                    <span className="font-medium">{label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <Button
                type="button"
                className="btn-primario w-full h-13 rounded-full text-base font-bold"
                onClick={() => navigate('/auth?mode=signup')}
              >
                Começar teste grátis
              </Button>
              <p className="text-center text-xs text-[#EFFCFA]/70">
                Ao criar a conta, você concorda com os{' '}
                <Link to="/termos" className="text-[#EADFAF] underline">
                  Termos de Uso
                </Link>{' '}
                e a{' '}
                <Link to="/privacidade" className="text-[#EADFAF] underline">
                  Política de Privacidade
                </Link>
                .
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="rounded-2xl bg-[#0D233B]/75 border border-[#255765] p-4 flex items-center gap-3 text-white">
          <div className="w-10 h-10 rounded-xl bg-[#216B50]/30 flex items-center justify-center shrink-0">
            <Cloud className="w-5 h-5 text-[#EADFAF]" />
          </div>
          <div className="text-xs text-[#EFFCFA]/80 leading-relaxed">
            Seus lançamentos ficam salvos na nuvem com sincronização entre dispositivos enquanto
            sua conta estiver ativa.
          </div>
        </div>

        <div className="text-center space-y-2 pb-4">
          <a
            href={WHATSAPP_SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-[#EADFAF] font-medium hover:underline"
          >
            <MessageCircle className="w-4 h-4" />
            Dúvidas? Falar com o suporte no WhatsApp
          </a>
          <div>
            <button
              type="button"
              onClick={() => navigate('/app')}
              className="text-xs text-[#EFFCFA]/70 hover:text-[#EADFAF] underline cursor-pointer"
            >
              Continuar no modo local
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
