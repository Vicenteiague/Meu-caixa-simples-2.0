import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { Button, Card, CardContent, Input } from '../components/ui/primitives';

export function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { updatePassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error('A senha deve ter pelo menos 6 caracteres');
      return;
    }
    if (password !== confirm) {
      toast.error('As senhas não coincidem');
      return;
    }
    setLoading(true);
    const { error } = await updatePassword(password);
    setLoading(false);
    if (error) {
      toast.error(error.message || 'Não foi possível alterar a senha');
      return;
    }
    toast.success('Senha alterada com sucesso!');
    navigate('/app', { replace: true });
  };

  return (
    <div className="min-h-screen site-luxury-bg flex items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md bg-[#081921]/80 border border-[#BCA774]/35 text-white backdrop-blur-xl shadow-[0_24px_60px_rgba(8,25,33,0.7)]">
        <CardContent className="p-6">
          <h1 className="text-2xl font-display font-bold mb-2 text-white">Criar nova senha</h1>
          <p className="text-[#EFFCFA]/75 mb-6 text-sm">
            Digite a nova senha da sua conta.
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#BCA774]" />
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nova senha"
                className="h-12 pl-12 bg-[#0D233B]/70 border-[#255765] text-white placeholder:text-[#EFFCFA]/40 focus-visible:border-[#EADFAF]"
                autoComplete="new-password"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#BCA774]" />
              <Input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Confirmar nova senha"
                className="h-12 pl-12 bg-[#0D233B]/70 border-[#255765] text-white placeholder:text-[#EFFCFA]/40 focus-visible:border-[#EADFAF]"
                autoComplete="new-password"
              />
            </div>
            <Button
              type="submit"
              className="btn-primario w-full h-12 rounded-full text-base font-bold"
              disabled={loading}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Salvar nova senha'}
            </Button>
          </form>
          <button
            type="button"
            onClick={() => navigate('/auth')}
            className="mt-6 w-full text-center text-[#EADFAF] font-semibold hover:underline cursor-pointer"
          >
            Voltar para o login
          </button>
        </CardContent>
      </Card>
    </div>
  );
}

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate(user ? '/app' : '/auth', { replace: true });
    }, 600);
    return () => clearTimeout(timer);
  }, [user, navigate]);

  return (
    <div className="min-h-screen site-luxury-bg flex flex-col items-center justify-center gap-3">
      <Loader2 className="w-6 h-6 animate-spin text-[#EADFAF]" />
      <p className="text-sm text-[#EFFCFA]/80">Entrando...</p>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center site-luxury-bg">
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-display font-bold text-[#EADFAF]">404</h1>
        <p className="mb-4 text-xl text-[#EFFCFA]/80">Oops! Page not found</p>
        <a href="/" className="text-[#EADFAF] underline hover:text-white">
          Return to Home
        </a>
      </div>
    </div>
  );
}
