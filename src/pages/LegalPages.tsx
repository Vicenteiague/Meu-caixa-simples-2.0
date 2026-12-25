import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, MessageCircle, ShieldCheck } from 'lucide-react';
import { Button, Card, CardContent } from '../components/ui/primitives';
import { WHATSAPP_SUPPORT_URL } from '../lib/utils';

function LegalLayout({
  title,
  icon: Icon,
  updatedAt,
  children,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  updatedAt: string;
  children: React.ReactNode;
}) {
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
          <h1 className="font-bold text-lg text-white truncate">{title}</h1>
        </div>
      </header>

      <main className="flex-1 px-4 py-6 max-w-lg mx-auto w-full space-y-5">
        <div className="flex items-center gap-3 text-white">
          <div className="w-12 h-12 rounded-2xl bg-[#0F2F29] border border-[#BCA774]/40 flex items-center justify-center shrink-0">
            <Icon className="w-6 h-6 text-[#EADFAF]" />
          </div>
          <div>
            <h2 className="text-xl font-display font-bold text-white">{title}</h2>
            <p className="text-xs text-[#EFFCFA]/70">
              Meu Caixa Simples • Atualizado em {updatedAt}
            </p>
          </div>
        </div>

        <Card className="bg-[#081921]/85 border border-[#BCA774]/35 text-white backdrop-blur-xl">
          <CardContent className="p-6 space-y-5 text-sm leading-relaxed text-[#EFFCFA]/90">
            {children}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3 pb-6">
          <a
            href={WHATSAPP_SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              variant="outline"
              className="w-full h-11 bg-[#0D233B]/75 border-[#BCA774]/35 text-[#EADFAF] hover:bg-[#255765]/60 hover:text-white gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              Falar com o suporte no WhatsApp (67) 99317-4612
            </Button>
          </a>
        </div>
      </main>
    </div>
  );
}

export function TermsPage() {
  return (
    <LegalLayout
      title="Termos de Uso"
      icon={FileText}
      updatedAt="2026"
    >
      <section className="space-y-2">
        <h3 className="text-base font-bold text-[#EADFAF]">1. Finalidade do aplicativo</h3>
        <p>
          O <strong>Meu Caixa Simples</strong> é uma ferramenta de controle financeiro para
          registrar vendas, despesas, produtos, preços e acompanhar relatórios do dia a dia do
          seu negócio.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-base font-bold text-[#EADFAF]">2. Responsabilidade pelos dados</h3>
        <p>
          Os dados lançados no aplicativo são de responsabilidade exclusiva do usuário. O app
          não substitui orientação contábil, fiscal ou jurídica.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-base font-bold text-[#EADFAF]">3. Teste grátis e assinatura</h3>
        <p>
          Ao criar uma conta, você tem direito a um teste grátis de <strong>7 dias</strong>,
          sem necessidade de cartão de crédito.
        </p>
        <p>
          Após o período de teste, a assinatura é mensal (<strong>R$ 29,90/mês</strong>) e pode
          ser cancelada a qualquer momento, sem multa ou fidelidade.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-base font-bold text-[#EADFAF]">4. Modo local e conta</h3>
        <p>
          Sem uma conta criada, os dados ficam salvos apenas no navegador ou aparelho utilizado.
          Com uma conta ativa, os registros podem ser sincronizados para backup.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-base font-bold text-[#EADFAF]">5. Suporte e contato</h3>
        <p>
          Em caso de dúvidas sobre estes Termos de Uso ou sobre sua assinatura, entre em contato
          pelo WhatsApp <strong>(67) 99317-4612</strong>.
        </p>
      </section>
    </LegalLayout>
  );
}

export function PrivacyPage() {
  return (
    <LegalLayout
      title="Política de Privacidade"
      icon={ShieldCheck}
      updatedAt="2026"
    >
      <section className="space-y-2">
        <h3 className="text-base font-bold text-[#EADFAF]">1. Compromisso com a LGPD</h3>
        <p>
          O <strong>Meu Caixa Simples</strong> respeita a sua privacidade e segue as diretrizes
          da Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018).
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-base font-bold text-[#EADFAF]">2. Quais dados coletamos</h3>
        <p>Coletamos apenas os dados necessários para o funcionamento do aplicativo:</p>
        <ul className="list-disc pl-5 space-y-1 text-[#EFFCFA]/85">
          <li>Nome e e-mail (ao criar uma conta ou entrar com o Google);</li>
          <li>Lançamentos financeiros registrados por você (vendas, despesas e produtos);</li>
          <li>Preferências básicas do app, como nome do negócio e meta mensal.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h3 className="text-base font-bold text-[#EADFAF]">3. Para que usamos os dados</h3>
        <p>
          Seus dados servem exclusivamente para o <strong>funcionamento do aplicativo</strong>,
          exibição dos seus relatórios e <strong>sincronização/backup</strong> da sua conta.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-base font-bold text-[#EADFAF]">4. Não vendemos seus dados</h3>
        <p>
          Os seus dados pessoais e lançamentos financeiros{' '}
          <strong>não são vendidos nem compartilhados comercialmente com terceiros</strong>.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-base font-bold text-[#EADFAF]">5. Seus direitos e contato</h3>
        <p>
          Você pode consultar, exportar (CSV) ou solicitar a exclusão dos seus dados a qualquer
          momento. Para dúvidas ou solicitações relacionadas à privacidade, fale conosco pelo
          WhatsApp <strong>(67) 99317-4612</strong>.
        </p>
      </section>
    </LegalLayout>
  );
}
