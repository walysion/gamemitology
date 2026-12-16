import React, { useState } from 'react';
import { CIVILIZATIONS } from '../../config/civilizations';
import type { CivilizationId } from '../../types/game';
import { PantheonCrest } from '../common/PantheonCrest';
import { Shield, Sparkles, Compass, Globe } from 'lucide-react';

interface CivilizationSelectorProps {
  onConfirm: (villageName: string, civ: CivilizationId) => void;
  userEmail?: string | null;
  onOpenAuth?: () => void;
}

const HERO_CANDIDATES = [
  '/assets/hero-bg.png',
  '/assets/hero-bg.jpg',
  '/assets/hero-bg.webp',
];

export const CivilizationSelector: React.FC<CivilizationSelectorProps> = ({
  onConfirm,
  userEmail,
  onOpenAuth,
}) => {
  const [selectedCiv, setSelectedCiv] = useState<CivilizationId>('wallmapu');
  const [villageName, setVillageName] = useState('');
  const [bgIndex, setBgIndex] = useState(0);

  const civList = Object.values(CIVILIZATIONS);
  const currentCiv = CIVILIZATIONS[selectedCiv];
  const activeBgSrc = bgIndex < HERO_CANDIDATES.length ? HERO_CANDIDATES[bgIndex] : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(villageName || `Bastión de ${currentCiv.name.split(' ')[0]}`, selectedCiv);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#090d16]">
      {/* Imagen de fondo protagonista con movimiento cinematográfico */}
      {activeBgSrc && (
        <img
          src={activeBgSrc}
          alt="Choque de Panteones"
          onError={() => setBgIndex((prev) => prev + 1)}
          className="animate-hero-bg pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-100"
        />
      )}

      {/* Degradado suave en bordes superior e inferior */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#090d16]/75 via-transparent to-[#090d16]/85" />

      {/* Barra superior estilo píldora de cristal */}
      {onOpenAuth && (
        <div className="relative z-20 mx-auto flex max-w-6xl justify-end px-4 pt-4">
          <button
            type="button"
            onClick={onOpenAuth}
            className="ios-glass inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-1.5 text-xs font-semibold text-white transition hover:scale-105 hover:border-white/50"
          >
            <Globe className="h-3.5 w-3.5 text-sky-300" />
            {userEmail ? `Conectado: ${userEmail}` : 'Conectar Cuenta Multijugador'}
          </button>
        </div>
      )}

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-52px)] max-w-6xl flex-col justify-center px-4 py-5">
        <div className="mb-6 text-center">
          <span className="ios-glass inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-amber-200">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" /> Temporada I · Choque de Panteones
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)] sm:text-5xl">
            Elige tu Civilización Ancestral
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-xs font-medium text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)] sm:text-sm">
            Cuatro mitologías asimétricas compiten por el dominio del mundo. Forja tu imperio, domina el terreno y conquista las reliquias.
          </p>
        </div>

        {/* Tarjetas con Glassmorphism ahumado de alto contraste */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {civList.map((civ) => {
            const isSelected = civ.id === selectedCiv;
            return (
              <button
                key={civ.id}
                type="button"
                onClick={() => setSelectedCiv(civ.id)}
                style={
                  isSelected
                    ? {
                        borderColor: civ.accentColor,
                        boxShadow: `inset 0 1px 1px rgba(255,255,255,0.45), 0 20px 50px -10px ${civ.accentColor}66`,
                      }
                    : undefined
                }
                className={`group flex flex-col justify-between rounded-3xl border p-4 text-left transition-all duration-300 ${
                  isSelected
                    ? 'ios-glass-selected -translate-y-1 scale-[1.02]'
                    : 'ios-glass border-white/20 hover:-translate-y-1 hover:border-white/45'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <PantheonCrest civilization={civ.id} className="h-12 w-12 shrink-0" />
                    <span
                      className={`rounded-full border bg-slate-950/75 px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-md ${civ.badgeClass}`}
                    >
                      {civ.subtitle}
                    </span>
                  </div>

                  <h2 className="mt-3 text-lg font-bold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                    {civ.name}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-100 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                    {civ.description}
                  </p>

                  {/* Sub-panel interior de cristal */}
                  <div className="mt-3 rounded-2xl border border-white/15 bg-slate-950/65 p-3 backdrop-blur-md">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-white">
                      <Shield className="h-3.5 w-3.5 shrink-0" style={{ color: civ.accentColor }} />
                      {civ.passiveTitle}
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-slate-200">
                      {civ.passiveDescription}
                    </p>
                  </div>
                </div>

                <div className="mt-3 border-t border-white/15 pt-2.5">
                  <p className="text-[11px] font-medium text-slate-200">
                    Monumento Único: <span className="font-bold text-white">{civ.uniqueBuildingName}</span>
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Dock inferior flotante de cristal */}
        <form
          onSubmit={handleSubmit}
          className="ios-glass mx-auto mt-6 flex w-full max-w-xl flex-col gap-3 rounded-3xl border border-white/25 p-4 sm:flex-row sm:items-center"
        >
          <div className="flex-1">
            <label className="mb-1 block pl-1 text-[11px] font-semibold uppercase tracking-wider text-slate-200">
              Nombre de tu asentamiento inicial
            </label>
            <input
              type="text"
              value={villageName}
              onChange={(e) => setVillageName(e.target.value)}
              placeholder={`Ej. Ciudadela de ${currentCiv.name.split(' ')[0]}`}
              className="w-full rounded-2xl border border-white/25 bg-slate-950/75 px-4 py-2 text-sm text-white placeholder-slate-400 backdrop-blur-md transition focus:border-white/60 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            style={{
              backgroundColor: currentCiv.accentColor,
              boxShadow: `0 8px 25px -4px ${currentCiv.accentColor}80`,
            }}
            className="mt-auto inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-2.5 text-sm font-extrabold text-slate-950 transition hover:brightness-110 active:scale-95"
          >
            <Compass className="h-4 w-4" />
            Fundar Aldea
          </button>
        </form>
      </div>
    </div>
  );
};
