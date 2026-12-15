import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Music,
  Mic,
  Cloud,
  ShieldCheck,
  Cookie,
  HelpCircle,
  ArrowRight,
  Loader2,
  AlertCircle,
  Mail,
  Lock,
  User as UserIcon,
  Phone,
  Eye,
  EyeOff,
  CheckCircle2,
  UserPlus,
  LogIn,
} from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { ThemeMode, UserLevel } from '../types';
import { LegalTabId } from './LegalLgpdModal';

interface LoginScreenProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenLegal: (tab: LegalTabId) => void;
  onOpenHelp: () => void;
  onViewLanding: () => void;
}

type AuthCardMode = 'login' | 'register';

function formatBrPhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

const LEVEL_OPTIONS: Array<{ id: UserLevel; label: string; hint: string }> = [
  { id: 'beginner', label: 'Iniciante', hint: 'Acolhimento em PT' },
  { id: 'intermediate', label: 'Intermediário', hint: 'Prática guiada' },
  { id: 'advanced', label: 'Avançado', hint: 'Fluência natural' },
];

export const LoginScreen: React.FC<LoginScreenProps> = ({
  theme,
  onToggleTheme,
  onOpenLegal,
  onOpenHelp,
  onViewLanding,
}) => {
  const {
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
    isSigningIn,
    authError,
    clearAuthError,
  } = useFirebase();

  const [mode, setMode] = useState<AuthCardMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [userLevel, setUserLevel] = useState<UserLevel>('beginner');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [resetSentMessage, setResetSentMessage] = useState<string | null>(null);

  const switchMode = (nextMode: AuthCardMode) => {
    setMode(nextMode);
    setLocalError(null);
    setResetSentMessage(null);
    clearAuthError();
  };

  const handleGoogleLogin = async () => {
    setLocalError(null);
    setResetSentMessage(null);
    clearAuthError();
    await signInWithGoogle();
  };

  const handleEmailLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setResetSentMessage(null);
    clearAuthError();

    if (!email.trim() || !password) {
      setLocalError('Informe seu e-mail e sua senha para entrar.');
      return;
    }

    await signInWithEmail(email, password);
  };

  const handleSimpleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setResetSentMessage(null);
    clearAuthError();

    const cleanName = fullName.trim().replace(/\s+/g, ' ');
    if (cleanName.length < 2) {
      setLocalError('Informe seu nome completo para criar o cadastro.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setLocalError('Informe um endereço de e-mail válido.');
      return;
    }
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length > 0 && (phoneDigits.length < 10 || phoneDigits.length > 11)) {
      setLocalError('Se informar WhatsApp/telefone, digite DDD + número (10 ou 11 dígitos).');
      return;
    }
    if (password.length < 6) {
      setLocalError('Crie uma senha com pelo menos 6 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setLocalError('As senhas digitadas não coincidem.');
      return;
    }

    await signUpWithEmail({
      displayName: cleanName,
      email,
      password,
      phone: phone.trim() || undefined,
      userLevel,
    });
  };

  const handleForgotPassword = async () => {
    setLocalError(null);
    setResetSentMessage(null);
    clearAuthError();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setLocalError('Digite seu e-mail no campo acima e clique novamente em "Esqueci minha senha".');
      return;
    }

    const ok = await sendPasswordReset(email);
    if (ok) {
      setResetSentMessage(
        `Enviamos um link para redefinir sua senha para ${email.trim().toLowerCase()}. Confira sua caixa de entrada e spam.`
      );
    }
  };

  const displayedError = localError || authError;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      {/* Minimal Header */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="text-lg sm:text-xl font-extrabold tracking-tight text-white whitespace-nowrap">
          Purpose{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-amber-300">
            Talk
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onViewLanding}
            className="text-xs font-semibold text-slate-300 hover:text-white px-3 py-1.5 rounded-lg hover:bg-slate-900 transition cursor-pointer"
          >
            Conhecer planos
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Alternar para tema claro' : 'Alternar para tema escuro'}
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-400" />
            )}
          </button>
        </div>
      </header>

      {/* Main Auth Stage */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Context Column */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-400">
              Inglês com Louvor, Tecnologia e IA
            </p>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-[1.1]">
              Entre ou crie seu cadastro para iniciar sua jornada de inglês com propósito.
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl mx-auto lg:mx-0">
              Iniciantes são acolhidos em Português desde a primeira frase. Estude 148 louvores com pronúncia falada e cantada, pratique no microfone e salve tudo na nuvem.
            </p>

            <div className="space-y-3 pt-2 max-w-md mx-auto lg:mx-0 text-left">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-300 shrink-0 mt-0.5">
                  <Music className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">148 Louvores Mapeados</div>
                  <div className="text-xs text-slate-400">
                    Tradução fiel, contexto bíblico e guia rítmico de canto.
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-300 shrink-0 mt-0.5">
                  <Mic className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Mentores e Análise de Voz</div>
                  <div className="text-xs text-slate-400">
                    Feedback instantâneo de pronúncia e simulações cotidianas e tech.
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-300 shrink-0 mt-0.5">
                  <Cloud className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Progresso Sincronizado</div>
                  <div className="text-xs text-slate-400">
                    XP, ofensiva diária, flashcards SM-2 e assinatura salvos na sua conta.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Auth Card */}
          <div className="lg:col-span-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-5 max-w-md mx-auto">
              {/* Segmented Switcher */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className={`py-2 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    mode === 'login'
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Entrar</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className={`py-2 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    mode === 'register'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Criar Cadastro</span>
                </button>
              </div>

              <div className="space-y-1 text-center">
                <h2 className="text-xl font-extrabold text-white">
                  {mode === 'login' ? 'Acesse sua conta' : 'Criar cadastro simples'}
                </h2>
                <p className="text-xs text-slate-400">
                  {mode === 'login'
                    ? 'Entre com 1 clique via Google ou use seu e-mail e senha.'
                    : 'Preencha seus principais dados para escolher o plano e liberar os 7 dias grátis.'}
                </p>
              </div>

              {displayedError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200"
                >
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{displayedError}</span>
                </div>
              )}

              {resetSentMessage && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-200"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{resetSentMessage}</span>
                </div>
              )}

              {mode === 'login' ? (
                <div className="space-y-4">
                  {/* 1-Click Google Login */}
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={isSigningIn}
                    className="w-full py-3 px-5 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-70 text-slate-900 font-bold text-sm flex items-center justify-center gap-3 shadow-lg transition cursor-pointer"
                  >
                    {isSigningIn ? (
                      <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
                    ) : (
                      <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                        />
                      </svg>
                    )}
                    <span>{isSigningIn ? 'Conectando...' : 'Entrar com Google'}</span>
                  </button>

                  <div className="flex items-center gap-3 text-[11px] text-slate-500">
                    <div className="h-px flex-1 bg-slate-800" />
                    <span>ou entre com e-mail e senha</span>
                    <div className="h-px flex-1 bg-slate-800" />
                  </div>

                  {/* Email/Password Sign-In Form */}
                  <form onSubmit={handleEmailLoginSubmit} className="space-y-3">
                    <div>
                      <label htmlFor="login-email" className="block text-[11px] font-semibold text-slate-300 mb-1">
                        E-mail
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          id="login-email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="voce@exemplo.com"
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:outline-none text-sm text-white placeholder:text-slate-500"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label htmlFor="login-password" className="text-[11px] font-semibold text-slate-300">
                          Senha
                        </label>
                        <button
                          type="button"
                          onClick={handleForgotPassword}
                          disabled={isSigningIn}
                          className="text-[11px] text-indigo-400 hover:text-indigo-300 underline cursor-pointer"
                        >
                          Esqueci minha senha
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          id="login-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Sua senha"
                          className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:outline-none text-sm text-white placeholder:text-slate-500"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSigningIn}
                      className="w-full py-3 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-70 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition cursor-pointer"
                    >
                      {isSigningIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                      <span>{isSigningIn ? 'Entrando...' : 'Entrar com E-mail'}</span>
                    </button>
                  </form>

                  <p className="text-center text-xs text-slate-400">
                    Ainda não tem conta?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('register')}
                      className="font-bold text-emerald-400 hover:text-emerald-300 underline cursor-pointer"
                    >
                      Criar cadastro simples
                    </button>
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Simple Registration Form */}
                  <form onSubmit={handleSimpleRegisterSubmit} className="space-y-3">
                    <div>
                      <label htmlFor="reg-name" className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Nome completo *
                      </label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          id="reg-name"
                          type="text"
                          autoComplete="name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Seu nome e sobrenome"
                          maxLength={120}
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none text-sm text-white placeholder:text-slate-500"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="reg-email" className="block text-[11px] font-semibold text-slate-300 mb-1">
                        E-mail *
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          id="reg-email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="seu@email.com"
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none text-sm text-white placeholder:text-slate-500"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="reg-phone" className="block text-[11px] font-semibold text-slate-300 mb-1">
                        WhatsApp / Telefone <span className="text-slate-500 font-normal">(opcional)</span>
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          id="reg-phone"
                          type="tel"
                          autoComplete="tel"
                          value={phone}
                          onChange={(e) => setPhone(formatBrPhoneInput(e.target.value))}
                          placeholder="(11) 99999-9999"
                          maxLength={16}
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none text-sm text-white placeholder:text-slate-500"
                        />
                      </div>
                    </div>

                    <div>
                      <span className="block text-[11px] font-semibold text-slate-300 mb-1.5">
                        Seu nível atual de inglês
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {LEVEL_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setUserLevel(opt.id)}
                            className={`px-2 py-2 rounded-xl border text-left transition cursor-pointer ${
                              userLevel === opt.id
                                ? 'bg-indigo-600/25 border-indigo-500 text-white'
                                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            <div className="text-[11px] font-bold leading-tight">{opt.label}</div>
                            <div className="text-[10px] text-slate-400 leading-tight mt-0.5">{opt.hint}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label htmlFor="reg-password" className="block text-[11px] font-semibold text-slate-300 mb-1">
                          Senha (mín. 6) *
                        </label>
                        <div className="relative">
                          <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            id="reg-password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••"
                            minLength={6}
                            className="w-full pl-8 pr-8 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none text-sm text-white placeholder:text-slate-500"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="reg-confirm" className="block text-[11px] font-semibold text-slate-300 mb-1">
                          Confirmar senha *
                        </label>
                        <div className="relative">
                          <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            id="reg-confirm"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="••••••"
                            minLength={6}
                            className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none text-sm text-white placeholder:text-slate-500"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSigningIn}
                      className="w-full py-3 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-70 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition cursor-pointer"
                    >
                      {isSigningIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                      <span>{isSigningIn ? 'Criando cadastro...' : 'Criar Cadastro e Escolher Plano'}</span>
                    </button>
                  </form>

                  <div className="flex items-center gap-3 text-[11px] text-slate-500">
                    <div className="h-px flex-1 bg-slate-800" />
                    <span>ou cadastre em 1 clique</span>
                    <div className="h-px flex-1 bg-slate-800" />
                  </div>

                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={isSigningIn}
                    className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-70 text-slate-900 font-bold text-xs flex items-center justify-center gap-2.5 shadow transition cursor-pointer"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                      />
                    </svg>
                    <span>Continuar com Google</span>
                  </button>
                </div>
              )}

              <div className="pt-3 border-t border-slate-800 space-y-2.5 text-center">
                <button
                  type="button"
                  onClick={onViewLanding}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-950/70 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 hover:text-white inline-flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <span>Conhecer metodologia e planos (7 dias grátis)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-[11px] text-slate-400 text-center leading-relaxed">
                Ao continuar, você concorda com os{' '}
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="text-indigo-300 hover:text-white underline cursor-pointer"
                >
                  Termos de Uso
                </button>{' '}
                e com a{' '}
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="text-emerald-300 hover:text-white underline cursor-pointer"
                >
                  Política de Privacidade (LGPD)
                </button>
                .
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-4 px-6 text-center text-xs text-slate-500 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
        <span>Purpose Talk · Suporte: crescimentopp02@gmail.com</span>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={onOpenHelp}
          className="text-slate-400 hover:text-white inline-flex items-center gap-1 underline cursor-pointer"
        >
          <HelpCircle className="w-3 h-3" />
          <span>Central de Ajuda</span>
        </button>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => onOpenLegal('cookies')}
          className="text-slate-400 hover:text-white inline-flex items-center gap-1 underline cursor-pointer"
        >
          <Cookie className="w-3 h-3" />
          <span>Cookies</span>
        </button>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => onOpenLegal('privacy')}
          className="text-slate-400 hover:text-white inline-flex items-center gap-1 underline cursor-pointer"
        >
          <ShieldCheck className="w-3 h-3" />
          <span>Privacidade (LGPD)</span>
        </button>
      </footer>
    </div>
  );
};
