import React, { useState } from 'react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import {
  Sparkles,
  Mail,
  Lock,
  User,
  AlertCircle,
  CheckCircle2,
  Shield,
  Swords,
  Globe,
  ArrowRight,
} from 'lucide-react';

interface LandingAuthGateProps {
  onGuestDemo?: () => void;
}

const HERO_CANDIDATES = [
  '/assets/hero-bg.png',
  '/assets/hero-bg.jpg',
  '/assets/hero-bg.webp',
];

export const LandingAuthGate: React.FC<LandingAuthGateProps> = ({ onGuestDemo }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [bgIndex, setBgIndex] = useState(0);

  const activeBgSrc = bgIndex < HERO_CANDIDATES.length ? HERO_CANDIDATES[bgIndex] : null;

  const handleGoogleLogin = async () => {
    if (!supabase) {
      setError('Configura primero tus variables VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.');
      return;
    }
    setGoogleLoading(true);
    setError(null);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (oauthError) throw oauthError;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'No se pudo iniciar con Google.';
      setError(msg);
      setGoogleLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setError('Supabase no está configurado en el archivo .env.');
      return;
    }
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (mode === 'register') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpError) throw signUpError;

        if (data.user) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            username: username.trim() || email.split('@')[0],
          });
        }
        setMessage('¡Comandante registrado! Entrando al mundo...');
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Credenciales inválidas.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#090d16] px-4 py-10">
      {activeBgSrc && (
        <img
          src={activeBgSrc}
          alt="Choque de Panteones"
          onError={() => setBgIndex((prev) => prev + 1)}
          className="animate-hero-bg pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-100"
        />
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#090d16]/85 via-[#090d16]/45 to-[#090d16]/80" />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-12">
        {/* Columna Izquierda: Presentación Épica del Juego */}
        <div className="space-y-6 lg:col-span-7">
          <span className="ios-glass inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-amber-200">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            MMORTS Multijugador · Temporada I
          </span>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.95)] sm:text-6xl">
            Choque de Panteones
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-100 drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)] sm:text-lg">
            Comanda las civilizaciones de <strong>Helenos, Kemet, Wallmapu o Rapa Nui</strong> en un mundo persistente en tiempo real. Sin Pay-to-Win y con Guardia Nocturna para jugar a tu ritmo.
          </p>

          <div className="grid max-w-xl gap-3 sm:grid-cols-3">
            <div className="ios-glass rounded-2xl border border-white/20 p-3.5">
              <Globe className="h-5 w-5 text-sky-400" />
              <p className="mt-2 text-xs font-bold text-white">4 Panteones Únicos</p>
              <p className="mt-0.5 text-[11px] text-slate-300">Biomas, monumentos y tropas asimétricas.</p>
            </div>
            <div className="ios-glass rounded-2xl border border-white/20 p-3.5">
              <Swords className="h-5 w-5 text-amber-400" />
              <p className="mt-2 text-xs font-bold text-white">Combate Táctico</p>
              <p className="mt-0.5 text-[11px] text-slate-300">Formaciones de batalla y saqueo de ruinas.</p>
            </div>
            <div className="ios-glass rounded-2xl border border-white/20 p-3.5">
              <Shield className="h-5 w-5 text-emerald-400" />
              <p className="mt-2 text-xs font-bold text-white">Guardia Nocturna</p>
              <p className="mt-0.5 text-[11px] text-slate-300">Escudo diario configurable sin madrugadas.</p>
            </div>
          </div>
        </div>

        {/* Columna Derecha: Tarjeta de Acceso iOS Glass */}
        <div className="lg:col-span-5">
          <div className="ios-glass rounded-3xl border border-white/25 p-6 sm:p-8">
            <div className="mb-5 text-center">
              <h2 className="text-2xl font-bold text-white">Portal del Comandante</h2>
              <p className="mt-1 text-xs text-slate-300">
                Ingresa para fundar tu imperio o continuar tu campaña
              </p>
            </div>

            {/* Botón Oficial de Google */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={googleLoading || !isSupabaseConfigured}
              className="flex w-full items-center justify-center gap-3 rounded-2xl border border-white/30 bg-white px-4 py-3 text-sm font-bold text-slate-900 shadow-lg transition hover:bg-slate-100 active:scale-[0.99] disabled:opacity-50"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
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
              {googleLoading ? 'Conectando con Google...' : 'Continuar con Google'}
            </button>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-white/15" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                o con tu correo
              </span>
              <div className="h-px flex-1 bg-white/15" />
            </div>

            {/* Selector Login / Registro */}
            <div className="mb-4 grid grid-cols-2 rounded-2xl border border-white/15 bg-slate-950/60 p-1">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`rounded-xl py-2 text-xs font-bold transition ${
                  mode === 'login' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Iniciar Sesión
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`rounded-xl py-2 text-xs font-bold transition ${
                  mode === 'register' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Crear Cuenta
              </button>
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Nombre de Comandante
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Ej. Lautaro_CL"
                      className="w-full rounded-xl border border-white/20 bg-slate-950/75 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Correo electrónico
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="comandante@correo.com"
                    className="w-full rounded-xl border border-white/20 bg-slate-950/75 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Contraseña</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full rounded-xl border border-white/20 bg-slate-950/75 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/50 p-3 text-xs text-rose-200">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {message && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/50 p-3 text-xs text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{message}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-500 disabled:opacity-50"
              >
                {loading
                  ? 'Entrando...'
                  : mode === 'login'
                  ? 'Entrar al Imperio'
                  : 'Registrarme y Elegir Panteón'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {onGuestDemo && (
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={onGuestDemo}
                  className="text-[11px] font-medium text-slate-400 underline decoration-slate-600 underline-offset-4 hover:text-slate-200"
                >
                  Probar modo local sin cuenta
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
