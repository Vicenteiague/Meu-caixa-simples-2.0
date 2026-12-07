import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowRight,
  Calculator,
  ChartColumn,
  CircleCheck,
  Clock,
  CloudUpload,
  CreditCard,
  Link2,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { START_FREE_URL, WHATSAPP_URL } from '../lib/utils';

const FEATURES = [
  {
    icon: Wallet,
    title: 'Vendas e Despesas',
    desc: 'Registre entradas e saídas em segundos, direto do celular.',
  },
  {
    icon: QrCode,
    title: 'Controle de Pix',
    desc: 'Acompanhe todo movimento de Pix separado das outras vendas.',
  },
  {
    icon: Calculator,
    title: 'Calculadora de Lucro',
    desc: 'Some custos, defina o preço e veja o lucro real de cada produto.',
  },
  {
    icon: ChartColumn,
    title: 'Relatórios Inteligentes',
    desc: 'Desempenho do dia, semana, mês e período personalizado.',
  },
  {
    icon: CloudUpload,
    title: 'Backup na Nuvem',
    desc: 'Seus dados sincronizados e seguros, mesmo se trocar de celular.',
  },
  {
    icon: Smartphone,
    title: 'Funciona Offline',
    desc: 'Use mesmo sem internet — perfeito para qualquer lugar.',
  },
];

const BENEFITS = [
  'Saiba exatamente quanto entrou e saiu todos os dias',
  'Descubra qual produto realmente dá lucro',
  'Acabe com a confusão de anotar em caderno ou papel',
  'Tome decisões baseadas em dados, não em achismo',
  'Tenha controle total do seu caixa em poucos toques',
];

const STEPS = [
  {
    n: '01',
    title: 'Cadastre-se grátis',
    desc: 'Crie sua conta em menos de 1 minuto. Sem cartão de crédito.',
  },
  {
    n: '02',
    title: 'Registre vendas e despesas',
    desc: 'Use os botões rápidos e o Pix integrado para lançar tudo.',
  },
  {
    n: '03',
    title: 'Veja seu lucro crescer',
    desc: 'Acompanhe relatórios e tome decisões com mais clareza.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Maria',
    role: 'Confeitaria',
    text: 'Antes eu anotava tudo em caderno e vivia perdendo. Hoje vejo meu lucro em tempo real.',
  },
  {
    name: 'Carlos',
    role: 'Lanchonete',
    text: 'A calculadora de lucro mudou meu negócio. Aumentei minha margem em 30%.',
  },
  {
    name: 'Juliana',
    role: 'Loja de Roupas',
    text: 'Simples, rápido e funciona até offline. Perfeito para o dia a dia da loja.',
  },
];

function MouseSpotlight() {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const smoothX = useSpring(x, { stiffness: 120, damping: 20, mass: 0.4 });
  const smoothY = useSpring(y, { stiffness: 120, damping: 20, mass: 0.4 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [x, y]);

  const background = useMotionTemplate`radial-gradient(380px circle at ${smoothX}px ${smoothY}px, hsl(172 80% 55% / 0.10), transparent 60%)`;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 hidden md:block"
      style={{ background }}
    />
  );
}

function AmbientBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      <motion.div
        className="absolute -top-40 -left-40 w-[700px] h-[700px] rounded-full blur-3xl opacity-40"
        style={{ background: 'radial-gradient(circle, hsl(172 80% 50%) 0%, transparent 70%)' }}
        animate={{ x: [0, 80, -40, 0], y: [0, 60, -20, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-1/3 -right-40 w-[600px] h-[600px] rounded-full blur-3xl opacity-30"
        style={{ background: 'radial-gradient(circle, hsl(260 80% 55%) 0%, transparent 70%)' }}
        animate={{ x: [0, -60, 40, 0], y: [0, 40, -60, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-0 left-1/3 w-[500px] h-[500px] rounded-full blur-3xl opacity-25"
        style={{ background: 'radial-gradient(circle, hsl(200 90% 55%) 0%, transparent 70%)' }}
        animate={{ x: [0, 40, -60, 0], y: [0, -60, 30, 0] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div
        className="absolute inset-0 opacity-[0.05] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>")`,
        }}
      />
    </div>
  );
}


function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-80px' }}
      variants={{
        hidden: { opacity: 0, y: 40 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

function ParallaxBox({
  children,
  offset = 60,
}: {
  children: React.ReactNode;
  offset?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);
  return (
    <motion.div ref={ref} style={{ y }}>
      {children}
    </motion.div>
  );
}

export default function LandingPage() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 90, damping: 20 });

  return (
    <div
      className="relative min-h-screen overflow-x-clip text-white"
      style={{
        background: 'radial-gradient(ellipse at top, #0c1424 0%, #050810 45%, #03060d 100%)',
        fontFamily: 'var(--font-body)',
      }}
    >
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] origin-left z-50"
        style={{
          scaleX,
          background: 'linear-gradient(90deg, hsl(172 80% 55%), hsl(260 80% 65%))',
        }}
      />

      <AmbientBackground />
      <MouseSpotlight />

      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="sticky top-0 z-40 backdrop-blur-xl bg-black/30 border-b border-white/5"
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-[0_0_20px_hsl(172_80%_50%_/_0.5)]">
              <Wallet className="w-4 h-4 text-black" />
            </div>
            <span className="font-display font-semibold text-lg text-white">
              Meu Caixa Simples
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/auth" className="hidden sm:block">
              <button className="px-4 py-2 text-sm text-white/70 hover:text-white transition-colors cursor-pointer">
                Entrar
              </button>
            </Link>
            <a href={START_FREE_URL} target="_blank" rel="noopener noreferrer">
              <button className="px-4 py-2 text-sm font-semibold rounded-lg bg-white text-black hover:bg-white/90 transition-all hover:shadow-[0_8px_24px_rgba(255,255,255,0.15)] hover:-translate-y-0.5 cursor-pointer">
                Começar grátis
              </button>
            </a>
          </div>
        </div>
      </motion.header>

      <section className="relative z-10">
        <div className="max-w-6xl mx-auto px-6 pt-24 md:pt-32 pb-0 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-8"
          >
            <Sparkles className="w-3.5 h-3.5 text-teal-300" />
            <span className="text-[11px] uppercase tracking-[0.18em] text-white/70">
              Para pequenos empreendedores
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-hero font-semibold text-balance text-white"
          >
            O controle financeiro do seu negócio,
            <br />
            <span className="italic bg-gradient-to-r from-teal-300 via-teal-400 to-purple-300 bg-clip-text text-transparent">
              na palma da sua mão.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-8 text-body-pro text-white/60 max-w-xl mx-auto font-light leading-relaxed"
          >
            Registre vendas, despesas e Pix em segundos. Saiba quanto está lucrando todos os dias —
            direto do seu celular, mesmo sem internet.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.55 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-[14px] rounded-lg bg-teal-300 text-black font-semibold text-sm tracking-[0.03em] transition-shadow hover:bg-teal-200 hover:shadow-[0_8px_24px_hsl(172_80%_50%_/_0.35)] cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                Falar no WhatsApp
              </motion.button>
            </a>

            <a
              href={START_FREE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-[13px] rounded-lg bg-transparent border border-white/15 text-white font-medium text-sm tracking-[0.03em] hover:border-teal-300/40 hover:text-teal-300 hover:bg-white/[0.03] transition-all cursor-pointer"
              >
                Começar grátis
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </motion.button>
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 max-w-md mx-auto"
          >
            <div className="relative rounded-3xl px-6 py-8 sm:px-8 sm:py-9 bg-gradient-to-b from-[#0a2b20] via-[#061c14] to-[#03110c] border border-[#e5be63]/35 overflow-hidden shadow-[0_28px_70px_-15px_rgba(0,0,0,0.85),0_0_55px_rgba(16,185,129,0.14)]">
              <div className="pointer-events-none absolute top-0 left-10 right-10 h-px bg-gradient-to-r from-transparent via-[#f3d47a]/70 to-transparent" />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(360px circle at 50% 18%, rgba(235, 198, 107, 0.16), transparent 60%), radial-gradient(420px circle at 50% 42%, rgba(16, 185, 129, 0.22), transparent 65%)',
                }}
              />

              <div className="relative">
                <h2 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-white">
                  Meu Caixa{' '}
                  <span className="bg-gradient-to-r from-[#f8e196] via-[#e5be63] to-[#f4d786] bg-clip-text text-transparent">
                    Simples.
                  </span>
                </h2>
                <p className="mt-1.5 text-sm sm:text-base font-medium text-white/90">
                  A solução que você precisa!
                </p>

                <div className="relative my-7 flex items-center justify-center">
                  <div
                    className="pointer-events-none absolute w-56 h-56 rounded-full blur-2xl opacity-55"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(16, 185, 129, 0.45) 0%, rgba(229, 190, 99, 0.2) 45%, transparent 72%)',
                    }}
                  />

                  <div className="pointer-events-none absolute left-2 sm:left-5 top-4 w-9 h-9 rounded-full bg-gradient-to-br from-[#f8e196] via-[#d9a841] to-[#9b6e1c] shadow-[0_6px_18px_rgba(229,190,99,0.4)] flex items-center justify-center -rotate-12 border border-[#fff2b8]/60">
                    <span className="font-mono-pro text-xs font-extrabold text-[#3c2705]">R$</span>
                  </div>
                  <div className="pointer-events-none absolute right-3 sm:right-6 top-6 w-10 h-10 rounded-xl bg-gradient-to-br from-[#124936] to-[#08241b] border border-emerald-400/40 shadow-lg flex items-center justify-center rotate-12">
                    <QrCode className="w-5 h-5 text-emerald-300" />
                  </div>
                  <div className="pointer-events-none absolute left-4 sm:left-8 bottom-6 w-10 h-10 rounded-xl bg-gradient-to-br from-[#124936] to-[#08241b] border border-emerald-400/40 shadow-lg flex items-center justify-center -rotate-6">
                    <CreditCard className="w-5 h-5 text-emerald-300" />
                  </div>
                  <div className="pointer-events-none absolute right-3 sm:right-7 bottom-8 w-8 h-8 rounded-full bg-gradient-to-br from-[#f8e196] via-[#d9a841] to-[#9b6e1c] shadow-[0_6px_18px_rgba(229,190,99,0.4)] flex items-center justify-center rotate-12 border border-[#fff2b8]/60">
                    <TrendingUp className="w-3.5 h-3.5 text-[#3c2705]" />
                  </div>

                  <div className="relative w-[170px] rounded-[26px] p-1.5 bg-gradient-to-b from-zinc-700 via-zinc-900 to-zinc-800 border border-white/15 shadow-[0_20px_45px_rgba(0,0,0,0.75)]">
                    <div className="rounded-[20px] overflow-hidden bg-[#f4faf7] text-slate-900 text-left">
                      <div className="bg-gradient-to-br from-[#0d6e4e] to-[#084c36] px-3 pt-4 pb-3 text-white relative">
                        <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-12 h-2.5 rounded-full bg-black/50" />
                        <div className="text-[9px] text-emerald-200 font-medium mt-1">
                          Saldo Atual
                        </div>
                        <div className="font-mono-pro text-base font-bold tracking-tight">
                          R$ 1.840,00
                        </div>
                      </div>

                      <div className="p-2.5 space-y-2">
                        <div className="rounded-lg bg-white p-2 border border-emerald-900/10 shadow-xs">
                          <div className="flex items-center justify-between text-[9px] text-slate-500 font-semibold mb-1.5">
                            <span>Resumo</span>
                            <span className="text-emerald-600">+18%</span>
                          </div>
                          <div className="flex items-end gap-1 h-8">
                            {[45, 70, 55, 85, 65, 95, 80].map((h, idx) => (
                              <div
                                key={idx}
                                className="flex-1 rounded-t bg-gradient-to-t from-emerald-600 to-emerald-400"
                                style={{ height: `${h}%` }}
                              />
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1 text-[9px]">
                          <div className="flex items-center justify-between rounded-md bg-white px-2 py-1 border border-slate-200/70">
                            <span className="font-semibold text-slate-700">Pix recebido</span>
                            <span className="font-mono-pro font-bold text-emerald-600">
                              +R$ 120
                            </span>
                          </div>
                          <div className="flex items-center justify-between rounded-md bg-white px-2 py-1 border border-slate-200/70">
                            <span className="font-semibold text-slate-700">Venda</span>
                            <span className="font-mono-pro font-bold text-emerald-600">
                              +R$ 240
                            </span>
                          </div>
                          <div className="flex items-center justify-between rounded-md bg-white px-2 py-1 border border-slate-200/70">
                            <span className="font-semibold text-slate-700">Despesa</span>
                            <span className="font-mono-pro font-bold text-rose-600">-R$ 65</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <ul className="space-y-2.5 text-left max-w-[300px] mx-auto">
                  {[
                    'Vendas & Despesas com 1 toque',
                    'Pix enviados & recebidos',
                    'Relatórios por período',
                    'Relatórios Visuais que qualquer um entende',
                    'Histórico de transações',
                    'Sem planilhas confusas',
                    'Funciona até offline!',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-white/95">
                      <CircleCheck
                        className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5"
                        strokeWidth={2.2}
                      />
                      <span className="leading-snug font-medium">{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7">
                  <a
                    href={START_FREE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <motion.button
                      whileHover={{ scale: 1.02, y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#0e9f6e] via-[#10b981] to-[#059669] border-2 border-[#f3d47a]/85 text-white font-bold text-base shadow-[0_0_28px_rgba(16,185,129,0.45),0_8px_20px_rgba(0,0,0,0.45)] hover:brightness-110 transition-all cursor-pointer"
                    >
                      <span>Baixar Grátis Agora</span>
                      <Link2 className="w-4 h-4 text-[#fdf0b5]" />
                    </motion.button>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 -mx-6 px-6 pt-8 pb-20 relative overflow-hidden"
          >
            {/* Emerald atmospheric stage + candlestick chart + golden sparkles behind card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(620px circle at 50% 42%, rgba(16, 185, 129, 0.24), rgba(6, 38, 29, 0.55) 55%, transparent 82%)',
              }}
            />

            <svg
              aria-hidden="true"
              viewBox="0 0 800 380"
              fill="none"
              className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
              preserveAspectRatio="xMidYMid slice"
            >
              <defs>
                <linearGradient id="waveGold" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#9d7424" stopOpacity="0.3" />
                  <stop offset="30%" stopColor="#e5be63" stopOpacity="0.85" />
                  <stop offset="50%" stopColor="#fff4be" stopOpacity="1" />
                  <stop offset="70%" stopColor="#e5be63" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#9d7424" stopOpacity="0.3" />
                </linearGradient>
                <linearGradient id="oceanBottom" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#07313d" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#041521" stopOpacity="0.95" />
                </linearGradient>
              </defs>

              {/* Rising financial trend curves */}
              <path
                d="M-20 320 C 120 305, 220 275, 340 285 C 460 295, 580 215, 790 115"
                stroke="#e5be63"
                strokeOpacity="0.45"
                strokeWidth="1.5"
              />
              <path
                d="M-20 345 C 140 325, 290 290, 420 250 C 560 205, 670 145, 810 85"
                stroke="#34d399"
                strokeOpacity="0.4"
                strokeWidth="1.3"
              />

              {/* Candlestick bars rising across the chart */}
              {[
                { x: 165, y: 270, h: 24, wickTop: 258, wickBot: 304, gold: false },
                { x: 185, y: 262, h: 22, wickTop: 250, wickBot: 294, gold: true },
                { x: 205, y: 250, h: 28, wickTop: 238, wickBot: 288, gold: false },
                { x: 225, y: 258, h: 18, wickTop: 246, wickBot: 284, gold: true },
                { x: 245, y: 242, h: 30, wickTop: 228, wickBot: 280, gold: false },
                { x: 265, y: 235, h: 24, wickTop: 222, wickBot: 268, gold: false },
                { x: 285, y: 244, h: 20, wickTop: 232, wickBot: 272, gold: true },
                { x: 305, y: 226, h: 32, wickTop: 212, wickBot: 266, gold: false },
                { x: 325, y: 218, h: 26, wickTop: 204, wickBot: 252, gold: true },
                { x: 345, y: 206, h: 30, wickTop: 192, wickBot: 244, gold: false },
                { x: 365, y: 214, h: 22, wickTop: 200, wickBot: 244, gold: true },
                { x: 385, y: 196, h: 34, wickTop: 182, wickBot: 238, gold: false },
                { x: 405, y: 188, h: 26, wickTop: 174, wickBot: 224, gold: false },
                { x: 425, y: 196, h: 20, wickTop: 184, wickBot: 226, gold: true },
                { x: 445, y: 176, h: 34, wickTop: 162, wickBot: 218, gold: false },
                { x: 465, y: 168, h: 28, wickTop: 154, wickBot: 206, gold: false },
                { x: 485, y: 174, h: 22, wickTop: 162, wickBot: 204, gold: true },
                { x: 505, y: 154, h: 36, wickTop: 140, wickBot: 198, gold: false },
                { x: 675, y: 148, h: 38, wickTop: 132, wickBot: 196, gold: false },
                { x: 695, y: 136, h: 32, wickTop: 120, wickBot: 178, gold: true },
                { x: 715, y: 118, h: 42, wickTop: 102, wickBot: 168, gold: false },
                { x: 735, y: 102, h: 36, wickTop: 86, wickBot: 148, gold: false },
              ].map((c, i) => (
                <g key={i} opacity="0.65">
                  <line
                    x1={c.x + 4}
                    y1={c.wickTop}
                    x2={c.x + 4}
                    y2={c.wickBot}
                    stroke={c.gold ? '#e8bf5a' : '#34d399'}
                    strokeWidth="1.2"
                  />
                  <rect
                    x={c.x}
                    y={c.y}
                    width="8"
                    height={c.h}
                    rx="1.5"
                    fill={c.gold ? '#e8bf5a' : '#10b981'}
                    fillOpacity="0.65"
                  />
                </g>
              ))}

              {/* Golden bokeh / particle sparkles */}
              {[
                { cx: 58, cy: 74, r: 2.2, o: 0.75 },
                { cx: 92, cy: 148, r: 1.5, o: 0.6 },
                { cx: 44, cy: 238, r: 2.0, o: 0.8 },
                { cx: 125, cy: 282, r: 1.4, o: 0.55 },
                { cx: 392, cy: 18, r: 2.4, o: 0.85 },
                { cx: 472, cy: 32, r: 1.6, o: 0.7 },
                { cx: 690, cy: 52, r: 2.2, o: 0.8 },
                { cx: 745, cy: 198, r: 1.8, o: 0.7 },
                { cx: 718, cy: 268, r: 2.3, o: 0.75 },
                { cx: 632, cy: 290, r: 1.5, o: 0.6 },
                { cx: 185, cy: 312, r: 1.6, o: 0.65 },
              ].map((s, idx) => (
                <circle key={idx} cx={s.cx} cy={s.cy} r={s.r} fill="#fbe597" fillOpacity={s.o} />
              ))}
            </svg>

            {/* Trust Card with luminous gold + emerald gradient rim */}
            <div className="max-w-2xl mx-auto relative">
              {/* Outer edge light flares (outside overflow-hidden so they actually glow) */}
              <div className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 w-52 h-3 rounded-full bg-[#fff1b5]/65 blur-md" />
              <div className="pointer-events-none absolute top-10 -left-1.5 w-3 h-40 rounded-full bg-[#f3d47a]/65 blur-md" />
              <div className="pointer-events-none absolute bottom-10 -right-1.5 w-3 h-40 rounded-full bg-emerald-400/65 blur-md" />
              <div className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 w-64 h-3 rounded-full bg-emerald-400/55 blur-md" />

              <div
                className="relative rounded-[22px] p-[1.5px] shadow-[0_0_55px_rgba(16,185,129,0.28),0_25px_60px_-15px_rgba(0,0,0,0.9)]"
                style={{
                  background:
                    'linear-gradient(135deg, #fff1b8 0%, #dfb24d 24%, rgba(229,190,99,0.4) 48%, rgba(16,185,129,0.65) 74%, #6ee7b7 100%)',
                }}
              >
                <div className="relative rounded-[20.5px] px-6 py-7 sm:px-9 sm:py-8 bg-[#08241d]/82 backdrop-blur-xl overflow-hidden">
                  {/* Soft internal glossy reflections + blurred emerald/gold glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(360px circle at 50% 0%, rgba(255, 240, 178, 0.16), transparent 60%), radial-gradient(380px circle at 88% 70%, rgba(16, 185, 129, 0.24), transparent 60%), radial-gradient(320px circle at 12% 80%, rgba(229, 190, 99, 0.12), transparent 60%)',
                    }}
                  />

                  {/* Shared gold SVG gradient definition */}
                  <svg width="0" height="0" className="absolute" aria-hidden="true">
                    <defs>
                      <linearGradient id="goldIconGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#fff4c4" />
                        <stop offset="50%" stopColor="#e8bf5a" />
                        <stop offset="100%" stopColor="#b98624" />
                      </linearGradient>
                    </defs>
                  </svg>

                  <div className="relative">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-5 sm:gap-6 text-left">
                      {/* 7 dias grátis */}
                      <div className="flex items-center gap-3">
                        <svg
                          viewBox="0 0 28 28"
                          fill="none"
                          className="w-7 h-7 shrink-0 drop-shadow-[0_0_8px_rgba(232,191,90,0.45)]"
                        >
                          <rect
                            x="3.5"
                            y="5.5"
                            width="21"
                            height="18.5"
                            rx="3.5"
                            stroke="url(#goldIconGrad)"
                            strokeWidth="2"
                          />
                          <path
                            d="M9 3.5V7M19 3.5V7M3.5 11H24.5"
                            stroke="url(#goldIconGrad)"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                          <rect
                            x="8"
                            y="14.5"
                            width="4"
                            height="3"
                            rx="0.8"
                            fill="url(#goldIconGrad)"
                          />
                        </svg>
                        <span className="text-[13px] sm:text-sm font-medium text-white leading-tight">
                          7 dias grátis
                        </span>
                      </div>

                      {/* Sem cartão de crédito */}
                      <div className="flex items-center gap-3">
                        <svg
                          viewBox="0 0 28 28"
                          fill="none"
                          className="w-7 h-7 shrink-0 drop-shadow-[0_0_8px_rgba(232,191,90,0.45)]"
                        >
                          <path
                            d="M14.5 21H5.5C4.12 21 3 19.88 3 18.5V8.5C3 7.12 4.12 6 5.5 6H21.5C22.88 6 24 7.12 24 8.5V12.5"
                            stroke="url(#goldIconGrad)"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                          <path d="M3 10.5H24" stroke="url(#goldIconGrad)" strokeWidth="2" />
                          <circle
                            cx="20.5"
                            cy="19.5"
                            r="4.5"
                            stroke="url(#goldIconGrad)"
                            strokeWidth="2"
                          />
                          <path
                            d="M17.5 16.5L23.5 22.5"
                            stroke="url(#goldIconGrad)"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </svg>
                        <span className="text-[13px] sm:text-sm font-medium text-white leading-tight">
                          Sem cartão de crédito
                        </span>
                      </div>

                      {/* Funciona offline */}
                      <div className="flex items-center gap-3">
                        <svg
                          viewBox="0 0 28 28"
                          fill="none"
                          className="w-7 h-7 shrink-0 drop-shadow-[0_0_8px_rgba(232,191,90,0.45)]"
                        >
                          <path
                            d="M9.5 21H8.2C5.33 21 3 18.67 3 15.8C3 13.15 4.98 10.97 7.54 10.65C8.32 7.45 11.2 5.2 14.5 5.2C18.35 5.2 21.5 8.2 21.73 12.01C23.62 12.55 25 14.3 25 16.35C25 18.08 24.02 19.58 22.58 20.32"
                            stroke="url(#goldIconGrad)"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                          <path
                            d="M5 4.5L23 23.5"
                            stroke="url(#goldIconGrad)"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </svg>
                        <span className="text-[13px] sm:text-sm font-medium text-white leading-tight">
                          Funciona offline
                        </span>
                      </div>

                      {/* Cancele quando quiser */}
                      <div className="flex items-center gap-3">
                        <svg
                          viewBox="0 0 28 28"
                          fill="none"
                          className="w-7 h-7 shrink-0 drop-shadow-[0_0_8px_rgba(232,191,90,0.45)]"
                        >
                          <circle
                            cx="14"
                            cy="14"
                            r="10.2"
                            stroke="url(#goldIconGrad)"
                            strokeWidth="2"
                          />
                          <path
                            d="M9.5 14.2L12.6 17.3L18.8 11"
                            stroke="url(#goldIconGrad)"
                            strokeWidth="2.1"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span className="text-[13px] sm:text-sm font-medium text-white leading-tight">
                          Cancele quando quiser
                        </span>
                      </div>
                    </div>

                    <div className="mt-7 flex flex-col items-center justify-center gap-2.5 text-[13px] sm:text-sm text-white/90">
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          {[...Array(5)].map((_, idx) => (
                            <Star
                              key={idx}
                              className="w-4 h-4 fill-[#eab949] text-[#eab949] drop-shadow-[0_0_6px_rgba(234,185,73,0.45)]"
                            />
                          ))}
                        </div>
                        <span className="font-mono-pro font-bold text-white text-base">4.9</span>
                        <span className="text-white/75">(2.300+ avaliações)</span>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-5 text-white/90">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-[#eab949] shrink-0" strokeWidth={2} />
                          <span>Suporte Seg–Sáb · 8h–20h</span>
                        </div>

                        <span className="hidden sm:block w-1 h-1 rounded-full bg-[#eab949]/60" />

                        <div className="flex items-center gap-2">
                          <ShieldCheck
                            className="w-4 h-4 text-[#eab949] shrink-0"
                            strokeWidth={2}
                          />
                          <span>Dados criptografados</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Golden curved wave divider at bottom of stage */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 110"
              fill="none"
              preserveAspectRatio="none"
              className="pointer-events-none absolute bottom-0 left-0 right-0 w-full h-16 sm:h-20"
            >
              <defs>
                <linearGradient id="goldArcStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#b08427" stopOpacity="0.25" />
                  <stop offset="30%" stopColor="#e5be63" stopOpacity="0.85" />
                  <stop offset="50%" stopColor="#fff4be" stopOpacity="1" />
                  <stop offset="70%" stopColor="#e5be63" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#b08427" stopOpacity="0.25" />
                </linearGradient>
                <linearGradient id="belowArcFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#07313c" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#040b16" stopOpacity="0.98" />
                </linearGradient>
              </defs>
              <path
                d="M0 10 C 320 92, 880 92, 1200 10 L 1200 110 L 0 110 Z"
                fill="url(#belowArcFill)"
              />
              <path
                d="M0 10 C 320 92, 880 92, 1200 10"
                stroke="url(#goldArcStroke)"
                strokeWidth="3"
              />
            </svg>
          </motion.div>
        </div>
      </section>

      <section className="relative z-10">
        <div className="max-w-6xl mx-auto px-6 pt-12 pb-28 md:pt-16 md:pb-36">
          <Reveal className="max-w-2xl mb-16">
            <p className="text-[11px] uppercase tracking-[0.18em] text-teal-300 mb-4">Recursos</p>
            <h2 className="font-display text-h1 font-semibold text-white">
              Tudo que você precisa,
              <br />
              <span className="italic bg-gradient-to-r from-[#f8e196] via-[#e5be63] to-[#c99b38] bg-clip-text text-transparent">
                nada que atrapalhe.
              </span>
            </h2>
          </Reveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((item, idx) => (
              <Reveal key={item.title} delay={idx * 0.06}>
                <motion.div
                  whileHover={{ y: -6, scale: 1.01 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="group relative h-full rounded-2xl p-8 bg-white/[0.03] border border-white/10 backdrop-blur-md overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.3),0_8px_24px_rgba(0,0,0,0.2)] hover:shadow-[0_2px_6px_rgba(0,0,0,0.3),0_16px_40px_rgba(0,0,0,0.3),0_0_40px_hsl(172_80%_50%_/_0.08)] hover:border-teal-300/30 transition-all duration-300"
                >
                  <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-teal-400 to-transparent opacity-0 group-hover:opacity-70 transition-opacity duration-300" />
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{
                      background:
                        'radial-gradient(400px circle at 50% 0%, hsl(172 80% 50% / 0.08), transparent 60%)',
                    }}
                  />
                  <div className="relative">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-teal-400/20 to-teal-600/10 border border-teal-400/20 flex items-center justify-center mb-6">
                      <item.icon className="w-5 h-5 text-teal-300" strokeWidth={1.6} />
                    </div>
                    <h3 className="font-display text-h3 font-semibold text-white mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-white/55 leading-relaxed font-light">{item.desc}</p>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="relative z-10 border-t border-white/5">
        <div className="max-w-5xl mx-auto px-6 py-28 md:py-36 grid md:grid-cols-2 gap-16 items-center">
          <Reveal>
            <p className="text-[11px] uppercase tracking-[0.18em] text-teal-300 mb-4">
              Por que usar
            </p>
            <h2 className="font-display text-h1 font-semibold text-white">
              Pare de adivinhar.
              <br />
              <span className="italic bg-gradient-to-r from-teal-300 to-purple-300 bg-clip-text text-transparent">
                Saiba quanto lucra.
              </span>
            </h2>
            <p className="mt-6 text-white/55 leading-relaxed font-light">
              Donos de pequenos negócios que usam o Meu Caixa Simples relatam mais clareza, menos
              estresse e decisões melhores logo na primeira semana.
            </p>
            <ul className="mt-8 space-y-4">
              {BENEFITS.map((benefit, idx) => (
                <motion.li
                  key={benefit}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                  className="flex items-start gap-3"
                >
                  <CircleCheck
                    className="w-5 h-5 text-teal-300 flex-shrink-0 mt-0.5"
                    strokeWidth={1.8}
                  />
                  <span className="text-white/80 font-light">{benefit}</span>
                </motion.li>
              ))}
            </ul>
            <div className="mt-10">
              <a href={START_FREE_URL} target="_blank" rel="noopener noreferrer">
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="group inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-gradient-to-br from-teal-300 to-teal-500 text-black font-semibold text-sm tracking-wide shadow-[0_10px_40px_-10px_hsl(172_80%_50%_/_0.6)] cursor-pointer"
                >
                  Quero testar grátis
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </motion.button>
              </a>
            </div>
          </Reveal>

          <ParallaxBox offset={40}>
            <Reveal delay={0.1}>
              <div className="relative rounded-2xl p-10 bg-gradient-to-br from-white/[0.06] to-white/[0.02] border border-white/10 backdrop-blur-xl overflow-hidden">
                <div
                  className="absolute inset-0 opacity-50"
                  style={{
                    background:
                      'radial-gradient(600px circle at 100% 0%, hsl(172 80% 50% / 0.15), transparent 60%)',
                  }}
                />
                <div className="relative">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">
                    Lucro do mês
                  </p>
                  <p className="mt-4 font-mono-pro text-5xl md:text-6xl font-medium text-white tracking-tight">
                    R$ 18.430
                  </p>
                  <p className="mt-2 text-sm text-teal-300 font-mono-pro flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" /> +32% vs mês anterior
                  </p>
                  <div className="mt-8 pt-8 border-t border-white/10 space-y-3">
                    <div className="flex justify-between items-baseline">
                      <span className="text-sm text-white/50">Vendas</span>
                      <span className="font-mono-pro text-white">R$ 24.900</span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-sm text-white/50">Despesas</span>
                      <span className="font-mono-pro text-white/60">R$ 6.470</span>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </ParallaxBox>
        </div>
      </section>

      <section className="relative z-10 border-t border-white/5">
        <div className="max-w-5xl mx-auto px-6 py-28 md:py-36">
          <Reveal className="mb-16 text-center">
            <p className="text-[11px] uppercase tracking-[0.18em] text-teal-300 mb-4">
              Como funciona
            </p>
            <h2 className="font-display text-h1 font-semibold text-white">
              Comece em{' '}
              <span className="italic bg-gradient-to-r from-teal-300 to-purple-300 bg-clip-text text-transparent">
                3 passos
              </span>
            </h2>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-10">
            {STEPS.map((step, idx) => (
              <Reveal key={step.n} delay={idx * 0.1}>
                <div className="relative">
                  <p className="font-mono-pro text-teal-300 text-sm mb-4">{step.n}</p>
                  <div className="h-px bg-gradient-to-r from-teal-400/60 via-white/10 to-transparent mb-6" />
                  <h3 className="font-display text-h3 font-semibold text-white mb-3">
                    {step.title}
                  </h3>
                  <p className="text-sm text-white/55 leading-relaxed font-light">{step.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="relative z-10 border-t border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-28 md:py-36">
          <Reveal className="mb-16 text-center">
            <p className="text-[11px] uppercase tracking-[0.18em] text-teal-300 mb-4">
              Depoimentos
            </p>
            <h2 className="font-display text-h1 font-semibold text-white">
              Quem usa,{' '}
              <span className="italic bg-gradient-to-r from-teal-300 to-purple-300 bg-clip-text text-transparent">
                recomenda.
              </span>
            </h2>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item, idx) => (
              <Reveal key={item.name} delay={idx * 0.08}>
                <motion.div
                  whileHover={{ y: -6 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="group h-full rounded-2xl p-8 bg-white/[0.03] border border-white/10 backdrop-blur-md relative overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.3),0_8px_24px_rgba(0,0,0,0.2)] hover:shadow-[0_2px_6px_rgba(0,0,0,0.3),0_16px_40px_rgba(0,0,0,0.3),0_0_40px_hsl(172_80%_50%_/_0.08)] hover:border-teal-300/30 transition-all duration-300"
                >
                  <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-teal-400 to-transparent opacity-0 group-hover:opacity-60 transition-opacity duration-300" />
                  <div className="flex gap-0.5 mb-6">
                    {[...Array(5)].map((_, sIdx) => (
                      <Star key={sIdx} className="w-4 h-4 fill-teal-300 text-teal-300" />
                    ))}
                  </div>
                  <p className="font-display text-h3 text-white/90 leading-snug">
                    &ldquo;{item.text}&rdquo;
                  </p>
                  <div className="mt-8 pt-6 border-t border-white/10">
                    <p className="font-semibold text-sm text-white">{item.name}</p>
                    <p className="text-xs text-white/40 mt-0.5">{item.role}</p>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="relative z-10 border-t border-white/5">
        <div className="max-w-3xl mx-auto px-6 py-28 md:py-36 text-center">
          <Reveal>
            <h2 className="font-display text-h1 font-semibold text-white">
              Comece hoje.
              <br />
              <span className="italic bg-gradient-to-r from-teal-300 to-purple-300 bg-clip-text text-transparent">
                Veja resultado amanhã.
              </span>
            </h2>
            <p className="mt-6 text-white/55 font-light">
              <span className="font-mono-pro text-white">7 dias grátis.</span> Sem cartão. Cancele
              quando quiser.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={START_FREE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto"
              >
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-br from-teal-300 to-teal-500 text-black font-semibold text-sm tracking-wide shadow-[0_10px_40px_-10px_hsl(172_80%_50%_/_0.6)] cursor-pointer"
                >
                  Criar conta grátis
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </motion.button>
              </a>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto"
              >
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white/5 border border-white/15 backdrop-blur-md text-white font-semibold text-sm tracking-wide hover:bg-white/10 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  Falar com suporte
                </motion.button>
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center">
              <Wallet className="w-4 h-4 text-black" />
            </div>
            <span className="font-display font-semibold text-white">Meu Caixa Simples</span>
          </div>
          <div className="text-center sm:text-right text-xs text-white/60 space-y-1">
            <p>Criado por BiositesAi com ♥️</p>
            <p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-pro text-teal-300 hover:text-teal-200 transition-colors"
              >
                67993174612
              </a>
            </p>
          </div>
        </div>
      </footer>

      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="wa-float"
        aria-label="Botão para contato no WhatsApp"
      >
        <svg className="wa-icon" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
          <path d="M.33,48.33,3.06,35.62A23.67,23.67,0,0,1,0,24,24.06,24.06,0,0,1,24.12,0h0a23.95,23.95,0,1,1,0,47.89,24.33,24.33,0,0,1-11-2.61ZM13.7,41.08l.67.36a20.3,20.3,0,0,0,9.74,2.49A20,20,0,1,0,4,24a19.78,19.78,0,0,0,2.89,10.3l.41.68L5.52,43Z" />
          <path d="M34.67,31.75C34.22,33,32,34.21,31,34.31S30,35.12,24.5,33s-9-7.77-9.27-8.13S13,21.92,13,19.27a6.08,6.08,0,0,1,1.89-4.5,2,2,0,0,1,1.45-.67c.36,0,.72.05,1,.05s.77-.18,1.22.9,1.54,3.72,1.67,4a1,1,0,0,1,.05.95,3.53,3.53,0,0,1-.54.89c-.28.32-.58.71-.82.95s-.55.56-.24,1.09a16.48,16.48,0,0,0,3,3.73,14.93,14.93,0,0,0,4.37,2.68c.54.26.86.22,1.17-.14s1.36-1.58,1.72-2.12.72-.45,1.22-.26,3.17,1.47,3.71,1.74.9.41,1,.63A4.4,4.4,0,0,1,34.67,31.75Z" />
        </svg>
      </a>
    </div>
  );
}
