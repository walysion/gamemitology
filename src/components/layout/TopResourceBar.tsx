import React from 'react';
import { Trees, Mountain, Hammer, Wheat, Compass, RotateCcw, Globe } from 'lucide-react';
import type { CivilizationConfig, ProductionRates, Resources } from '../../types/game';
import { PantheonCrest } from '../common/PantheonCrest';

interface TopResourceBarProps {
  villageName: string;
  coordinates: { x: number; y: number };
  civilization: CivilizationConfig;
  resources: Resources;
  rates: ProductionRates;
  maxStorage: number;
  userEmail: string | null;
  onOpenAuth: () => void;
  onReset: () => void;
}

export const TopResourceBar: React.FC<TopResourceBarProps> = ({
  villageName,
  coordinates,
  civilization,
  resources,
  rates,
  maxStorage,
  userEmail,
  onOpenAuth,
  onReset,
}) => {
  const items = [
    {
      label: 'Madera',
      value: Math.floor(resources.wood),
      rate: rates.wood,
      icon: Trees,
      color: 'text-emerald-400',
    },
    {
      label: 'Piedra',
      value: Math.floor(resources.stone),
      rate: rates.stone,
      icon: Mountain,
      color: 'text-amber-300',
    },
    {
      label: 'Metal / Obsidiana',
      value: Math.floor(resources.metal),
      rate: rates.metal,
      icon: Hammer,
      color: 'text-sky-400',
    },
    {
      label: 'Alimento',
      value: Math.floor(resources.food),
      rate: rates.food,
      icon: Wheat,
      color: 'text-yellow-400',
    },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-3">
          <PantheonCrest civilization={civilization.id} className="h-11 w-11" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-white">{villageName}</h1>
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                <Compass className="h-3 w-3 text-slate-400" />
                ({coordinates.x} | {coordinates.y})
              </span>
            </div>
            <span
              className={`inline-block rounded border px-2 py-0.5 text-[11px] font-medium ${civilization.badgeClass}`}
            >
              {civilization.name}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {items.map((item) => {
            const Icon = item.icon;
            const pct = Math.min(100, Math.round((item.value / maxStorage) * 100));
            return (
              <div
                key={item.label}
                className="min-w-[125px] rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Icon className={`h-3.5 w-3.5 ${item.color}`} />
                    {item.label}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-400">+{item.rate}/h</span>
                </div>
                <div className="mt-0.5 flex items-baseline justify-between">
                  <span className="text-sm font-bold text-white">{item.value.toLocaleString()}</span>
                  <span className="text-[10px] text-slate-500">/{maxStorage.toLocaleString()}</span>
                </div>
                <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: pct > 90 ? '#f87171' : civilization.accentColor,
                    }}
                  />
                </div>
              </div>
            );
          })}

          <button
            onClick={onOpenAuth}
            title="Estado de conexión multijugador"
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
              userEmail
                ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-indigo-400'
            }`}
          >
            <Globe className="h-4 w-4" />
            <span className="hidden md:inline">{userEmail ? 'Online' : 'Multijugador'}</span>
          </button>

          <button
            onClick={onReset}
            title="Reiniciar partida local"
            className="rounded-xl border border-slate-800 bg-slate-900 p-2.5 text-slate-400 transition hover:border-red-500/40 hover:text-red-400"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
