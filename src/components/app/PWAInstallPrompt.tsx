import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { Button, Card, CardContent } from '../ui/primitives';

function InstallGuideModal({
  open,
  onClose,
  isIOS,
  isInstallable,
  onTriggerInstall,
}: {
  open: boolean;
  onClose: () => void;
  isIOS: boolean;
  isInstallable: boolean;
  onTriggerInstall: () => Promise<void>;
}) {
  if (!open) return null;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      toast.success('Link do app copiado!');
    } catch {
      toast.error('Não foi possível copiar o link.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-[#081921] border border-[#BCA774]/45 text-white shadow-2xl overflow-hidden animate-slide-up sm:animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 pb-4 flex items-start justify-between gap-3 border-b border-[#BCA774]/20">
          <div className="flex items-center gap-3">
            <img
              src="/pwa-192x192.png"
              alt="Meu Caixa Simples"
              className="w-12 h-12 rounded-xl border border-[#BCA774]/45 shadow-md"
            />
            <div>
              <h3 className="font-display font-bold text-lg text-white leading-tight">
                Instalar Meu Caixa Simples
              </h3>
              <p className="text-xs text-[#EFFCFA]/75">
                Acesso rápido direto da tela inicial
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-[#255765]/50 flex items-center justify-center text-[#EFFCFA]/80 cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {isInstallable && (
            <Button
              onClick={() => void onTriggerInstall()}
              className="btn-primario w-full h-12 rounded-full text-base font-bold"
            >
              <Download className="w-5 h-5" />
              Instalar agora
            </Button>
          )}

          {isIOS ? (
            <div className="space-y-3 rounded-xl bg-[#0D233B]/80 border border-[#255765] p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-[#EADFAF]">
                iPhone / iPad (Safari)
              </p>
              <div className="flex items-start gap-3 text-sm text-[#EFFCFA]">
                <span className="w-6 h-6 rounded-full bg-[#216B50] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <p className="leading-snug">
                  Toque no botão <Share className="w-4 h-4 inline mx-0.5 text-[#EADFAF]" />{' '}
                  <strong>Compartilhar</strong> na barra do Safari.
                </p>
              </div>
              <div className="flex items-start gap-3 text-sm text-[#EFFCFA]">
                <span className="w-6 h-6 rounded-full bg-[#216B50] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <p className="leading-snug">
                  Role para baixo e toque em{' '}
                  <PlusSquare className="w-4 h-4 inline mx-0.5 text-[#EADFAF]" />{' '}
                  <strong>Adicionar à Tela de Início</strong>.
                </p>
              </div>
              <div className="flex items-start gap-3 text-sm text-[#EFFCFA]">
                <span className="w-6 h-6 rounded-full bg-[#216B50] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  3
                </span>
                <p className="leading-snug">
                  Confirme tocando em <strong>Adicionar</strong> no canto superior direito.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3 rounded-xl bg-[#0D233B]/80 border border-[#255765] p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-[#EADFAF]">
                Como instalar no navegador
              </p>
              <div className="flex items-start gap-3 text-sm text-[#EFFCFA]">
                <span className="w-6 h-6 rounded-full bg-[#216B50] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <p className="leading-snug">
                  No <strong>Android (Chrome)</strong>, toque no menu{' '}
                  <MoreVertical className="w-4 h-4 inline mx-0.5 text-[#EADFAF]" /> (3 pontinhos)
                  e escolha <strong>Instalar app</strong> ou{' '}
                  <strong>Adicionar à tela inicial</strong>.
                </p>
              </div>
              <div className="flex items-start gap-3 text-sm text-[#EFFCFA]">
                <span className="w-6 h-6 rounded-full bg-[#216B50] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <p className="leading-snug">
                  No <strong>iPhone (Safari)</strong>, toque em{' '}
                  <Share className="w-4 h-4 inline mx-0.5 text-[#EADFAF]" />{' '}
                  <strong>Compartilhar</strong> e depois{' '}
                  <strong>Adicionar à Tela de Início</strong>.
                </p>
              </div>
              <div className="flex items-start gap-3 text-sm text-[#EFFCFA]">
                <span className="w-6 h-6 rounded-full bg-[#216B50] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  3
                </span>
                <p className="leading-snug">
                  No <strong>Computador</strong>, clique no ícone de instalação na barra de
                  endereços do Chrome ou Edge.
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => void handleCopyLink()}
              className="flex-1 h-11 bg-[#0D233B]/70 border-[#255765] text-[#EADFAF] hover:bg-[#255765]/60 hover:text-white text-sm"
            >
              <Copy className="w-4 h-4" />
              Copiar link
            </Button>
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1 h-11 bg-transparent border-[#BCA774]/35 text-white hover:bg-[#255765]/40 text-sm"
            >
              Entendi
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PWAInstallSettingsCard() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);

  const handleInstallClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'accepted') {
        toast.success('Meu Caixa Simples instalado com sucesso!');
        setGuideOpen(false);
        return;
      }
      if (outcome === 'dismissed') {
        return;
      }
    }
    setGuideOpen(true);
  };

  if (isInstalled) {
    return (
      <Card className="border-success/30 bg-success-light/60">
        <CardContent className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-success/15 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5 text-success" />
          </div>
          <div>
            <h3 className="font-bold text-foreground">App instalado</h3>
            <p className="text-sm text-muted-foreground">
              O Meu Caixa Simples já está na sua tela inicial e funciona offline.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-3">
            <img
              src="/pwa-192x192.png"
              alt="Meu Caixa Simples"
              className="w-11 h-11 rounded-xl border border-[#BCA774]/40 shadow-sm shrink-0"
            />
            <div className="min-w-0">
              <h3 className="font-bold flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-primary shrink-0" />
                Instalar App
              </h3>
              <p className="text-sm text-muted-foreground">
                Acesse mais rápido, funciona offline
              </p>
            </div>
          </div>
          <Button
            onClick={() => void handleInstallClick()}
            className="w-full h-12 text-base font-bold"
            size="lg"
          >
            <Download className="w-5 h-5" />
            Instalar Meu Caixa Simples
          </Button>
        </CardContent>
      </Card>

      <InstallGuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        isIOS={isIOS}
        isInstallable={isInstallable}
        onTriggerInstall={handleInstallClick}
      />
    </>
  );
}

export function PWAInstallBanner() {
  const { isInstallable, isInstalled, isIOS, isDismissed, install, dismissBanner } =
    usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);

  if (isInstalled || isDismissed) {
    return null;
  }

  const shouldShow = isInstallable || isIOS;
  if (!shouldShow) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'accepted') {
        toast.success('Meu Caixa Simples instalado com sucesso!');
        setGuideOpen(false);
        return;
      }
      if (outcome === 'dismissed') {
        return;
      }
    }
    setGuideOpen(true);
  };

  return (
    <>
      <div className="fixed bottom-[4.5rem] left-3 right-3 z-40 max-w-lg mx-auto animate-slide-up">
        <div className="rounded-2xl bg-[#081921]/95 border border-[#BCA774]/45 text-white shadow-[0_12px_36px_rgba(8,25,33,0.65)] backdrop-blur-xl p-3 flex items-center gap-3">
          <img
            src="/pwa-192x192.png"
            alt="Meu Caixa Simples"
            className="w-11 h-11 rounded-xl border border-[#BCA774]/45 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm text-white truncate">Instalar Meu Caixa Simples</p>
            <p className="text-xs text-[#EFFCFA]/75 truncate">
              Abre rápido e funciona offline
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => void handleInstallClick()}
            className="btn-primario h-9 px-3.5 rounded-full text-xs font-bold shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Instalar
          </Button>
          <button
            type="button"
            onClick={dismissBanner}
            className="w-7 h-7 rounded-lg hover:bg-[#255765]/50 flex items-center justify-center text-[#EFFCFA]/70 shrink-0 cursor-pointer"
            aria-label="Fechar aviso de instalação"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <InstallGuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        isIOS={isIOS}
        isInstallable={isInstallable}
        onTriggerInstall={handleInstallClick}
      />
    </>
  );
}
