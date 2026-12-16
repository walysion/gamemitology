import React, { useState } from 'react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { Globe, Mail, Lock, User, LogOut, X, AlertCircle, CheckCircle2 } from 'lucide-react';

interface AuthModalProps {
  userEmail: string | null;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ userEmail, onClose }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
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
        setMessage('¡Cuenta creada! Si Supabase pide confirmar correo, revisa tu bandeja.');
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        onClose();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error de autenticación.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-indigo-500/20 p-2 text-indigo-400">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Servidor Multijugador</h2>
              <p className="text-xs text-slate-400">Sincronización en la nube con Supabase</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        {!isSupabaseConfigured ? (
          <div className="mt-5 space-y-3 rounded-xl border border-amber-500/30 bg-amber-950/25 p-4 text-xs text-amber-200">
            <p className="font-bold text-amber-300">Modo Local Activo (Sin llaves .env)</p>
            <p>
              Para activar el multijugador real entre tú y tu compañero, crea un archivo{' '}
              <code className="rounded bg-slate-950 px-1.5 py-0.5 text-white">.env</code> en la
              raíz del proyecto con:
            </p>
            <pre className="overflow-x-auto rounded-lg bg-slate-950 p-2.5 font-mono text-[11px] text-slate-300">
{`VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-anon-publica`}
            </pre>
            <p>Y ejecuta el archivo <code className="text-white">supabase/schema.sql</code> en el SQL Editor de Supabase.</p>
          </div>
        ) : userEmail ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 text-xs text-emerald-200">
              <p className="flex items-center gap-2 font-bold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" /> Sesión sincronizada
              </p>
              <p className="mt-1">Jugador: <strong>{userEmail}</strong></p>
              <p className="mt-1 text-slate-400">
                Tu aldea y coordenadas se guardan automáticamente en PostgreSQL y aparecen en el mapa de otros jugadores.
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/30 py-2.5 text-xs font-bold text-rose-300 hover:bg-rose-900/40"
            >
              <LogOut className="h-4 w-4" /> Cerrar Sesión
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-2 rounded-xl border border-slate-800 bg-slate-950 p-1">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  mode === 'login' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
              >
                Iniciar Sesión
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  mode === 'register' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
              >
                Crear Cuenta
              </button>
            </div>

            {mode === 'register' && (
              <div>
                <label className="mb-1 block text-xs text-slate-400">Nombre de Comandante</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ej. Lautaro_CL"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-sm text-white"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs text-slate-400">Correo electrónico</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">Contraseña</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-sm text-white"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {message && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-3 text-xs text-emerald-300">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-500 disabled:opacity-50"
            >
              {loading
                ? 'Conectando...'
                : mode === 'login'
                ? 'Entrar al Mundo'
                : 'Registrar Comandante'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
