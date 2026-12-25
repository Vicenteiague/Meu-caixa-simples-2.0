import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Lock, Mail, Phone, User } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { Button, Card, CardContent, Input } from '../components/ui/primitives';

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const [isLogin, setIsLogin] = useState(searchParams.get('mode') !== 'signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { signIn, signUp, signInWithGoogle, resetPasswordForEmail, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/app', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Preencha todos os campos');
      return;
    }
    if (!isLogin && password !== confirmPassword) {
      toast.error('As senhas não coincidem');
      return;
    }
    if (password.length < 6) {
      toast.error('A senha deve ter pelo menos 6 caracteres');
      return;
    }

    setSubmitting(true);
    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            toast.error('Email ou senha incorretos');
          } else {
            toast.error('Erro ao fazer login');
          }
        } else {
          toast.success('Login realizado com sucesso!');
          navigate('/app', { replace: true });
        }
      } else {
        if (!name.trim()) {
          toast.error('Preencha seu nome');
          setSubmitting(false);
          return;
        }
        const { error } = await signUp(email, password, {
          name: name.trim(),
          whatsapp: whatsapp.trim(),
        });
        if (error) {
          const msg = error.message.toLowerCase();
          if (msg.includes('already registered') || msg.includes('user already')) {
            toast.error('Este email já está cadastrado. Tente entrar.');
          } else if (msg.includes('invalid') && msg.includes('email')) {
            toast.error('Email inválido. Confira se digitou corretamente.');
          } else {
            toast.error(error.message || 'Erro ao criar conta');
          }
        } else {
          toast.success('Conta criada com sucesso!');
          navigate('/app', { replace: true });
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      toast.error('Digite seu email primeiro');
      return;
    }
    setSubmitting(true);
    const { error } = await resetPasswordForEmail(email);
    setSubmitting(false);
    if (error) {
      toast.error('Não foi possível enviar o email. Tente novamente em alguns minutos.');
      return;
    }
    toast.success('Enviamos um link de recuperação para o seu email.');
    navigate('/reset-password');
  };

  const handleGoogle = async () => {
    setSubmitting(true);
    const { error } = await signInWithGoogle();
    setSubmitting(false);
    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes('popup-closed-by-user') || msg.includes('cancelled-popup-request')) {
        toast.info('Login com Google cancelado.');
      } else if (msg.includes('popup-blocked')) {
        toast.error('Pop-up bloqueado pelo navegador. Permita pop-ups e tente novamente.');
      } else if (msg.includes('unauthorized-domain')) {
        toast.error('Domínio não autorizado no Firebase Authentication.');
      } else {
        toast.error('Não foi possível entrar com o Google. Tente novamente.');
      }
      return;
    }
    toast.success('Login com Google realizado com sucesso!');
    navigate('/app', { replace: true });
  };

  return (
    <div className="min-h-screen site-luxury-bg flex flex-col">
      <header className="sticky top-0 z-40 bg-[#081921]/75 backdrop-blur-xl border-b border-[#BCA774]/15 safe-top">
        <div className="flex items-center gap-3 px-4 h-14 max-w-lg mx-auto">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-10 h-10 rounded-xl bg-[#0F2F29]/70 border border-[#BCA774]/30 text-[#EADFAF] flex items-center justify-center hover:bg-[#216B50]/60 transition-colors cursor-pointer"
            aria-label="Voltar"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-bold text-lg text-white">{isLogin ? 'Entrar' : 'Criar conta'}</h1>
        </div>
      </header>

      <main className="flex-1 px-4 py-6 max-w-lg mx-auto w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#216B50] to-[#0F2F29] border border-[#BCA774]/50 flex items-center justify-center mx-auto mb-4 shadow-[0_12px_30px_rgba(8,25,33,0.55)]">
            <span className="text-3xl font-bold text-[#EADFAF]">M</span>
          </div>
          <h2 className="text-2xl font-display font-bold mb-2 text-white">
            Meu Caixa <span className="text-[#EADFAF]">Simples</span>
          </h2>
          <p className="text-[#EFFCFA]/75">
            {isLogin
              ? 'Entre para acessar seus dados de qualquer lugar'
              : 'Crie uma conta para fazer backup dos seus dados'}
          </p>
        </div>

        <Card className="bg-[#081921]/80 border border-[#BCA774]/35 text-white backdrop-blur-xl shadow-[0_24px_60px_rgba(8,25,33,0.7)]">
          <CardContent className="p-6">
            <Button
              type="button"
              variant="outline"
              className="w-full h-12 text-base font-semibold gap-3 bg-white text-[#081921] border-[#EADFAF]/60 hover:bg-[#EFFCFA] hover:text-[#081921]"
              onClick={handleGoogle}
              disabled={submitting}
            >
              <GoogleLogo />
              Continuar com Google
            </Button>

            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-[#BCA774]/25" />
              <span className="text-xs font-semibold text-[#EADFAF]/90 uppercase">ou</span>
              <div className="flex-1 h-px bg-[#BCA774]/30" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-[#EFFCFA] mb-2">
                      Nome
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#EADFAF]" />
                      <Input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Seu nome completo"
                        className="h-12 pl-12 bg-[#0D233B]/85 border-[#255765] text-white placeholder:text-[#EFFCFA]/55 focus-visible:border-[#EADFAF]"
                        autoComplete="name"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#EFFCFA] mb-2">
                      WhatsApp
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#EADFAF]" />
                      <Input
                        type="tel"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="(11) 99999-9999"
                        className="h-12 pl-12 bg-[#0D233B]/85 border-[#255765] text-white placeholder:text-[#EFFCFA]/55 focus-visible:border-[#EADFAF]"
                        autoComplete="tel"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-semibold text-[#EFFCFA] mb-2">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#EADFAF]" />
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    className="h-12 pl-12 bg-[#0D233B]/85 border-[#255765] text-white placeholder:text-[#EFFCFA]/55 focus-visible:border-[#EADFAF]"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#EFFCFA] mb-2">
                  Senha
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#EADFAF]" />
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-12 pl-12 bg-[#0D233B]/85 border-[#255765] text-white placeholder:text-[#EFFCFA]/55 focus-visible:border-[#EADFAF]"
                    autoComplete={isLogin ? 'current-password' : 'new-password'}
                  />
                </div>
                {!isLogin && (
                  <p className="text-xs text-[#EFFCFA]/75 mt-2">
                    Mínimo 6 caracteres. Evite senhas óbvias como &quot;123456&quot; ou &quot;senha&quot;.
                  </p>
                )}
              </div>

              {!isLogin && (
                <div>
                  <label className="block text-sm font-semibold text-[#EFFCFA] mb-2">
                    Confirmar senha
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#EADFAF]" />
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="h-12 pl-12 bg-[#0D233B]/85 border-[#255765] text-white placeholder:text-[#EFFCFA]/55 focus-visible:border-[#EADFAF]"
                      autoComplete="new-password"
                    />
                  </div>
                </div>
              )}

              <Button
                type="submit"
                className="btn-primario w-full h-12 rounded-full text-base font-bold"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {isLogin ? 'Entrando...' : 'Criando conta...'}
                  </>
                ) : isLogin ? (
                  'Entrar'
                ) : (
                  'Criar conta'
                )}
              </Button>
            </form>

            {!isLogin && (
              <p className="mt-3 text-center text-xs text-[#EFFCFA]/75 leading-relaxed">
                Ao criar a conta, você concorda com os{' '}
                <Link to="/termos" className="text-[#EADFAF] underline hover:text-white">
                  Termos de Uso
                </Link>{' '}
                e a{' '}
                <Link to="/privacidade" className="text-[#EADFAF] underline hover:text-white">
                  Política de Privacidade
                </Link>
                .
              </p>
            )}

            {isLogin && (
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={submitting}
                  className="text-sm text-[#EFFCFA]/85 font-medium hover:text-[#EADFAF] hover:underline cursor-pointer"
                >
                  Esqueci minha senha
                </button>
              </div>
            )}

            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="text-[#EADFAF] font-semibold hover:underline cursor-pointer"
              >
                {isLogin ? 'Não tem conta? Criar agora' : 'Já tem conta? Entrar'}
              </button>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-[#EFFCFA]/70 mt-6">
          Seus dados são criptografados e protegidos
        </p>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => navigate('/app')}
            className="text-xs text-[#EADFAF]/80 hover:text-[#EADFAF] underline cursor-pointer"
          >
            Usar no modo local sem conta
          </button>
        </div>
      </main>
    </div>
  );
}
