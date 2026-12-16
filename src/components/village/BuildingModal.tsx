import React, { useState } from 'react';
import { BUILDINGS_CONFIG } from '../../config/buildings';
import {
  canAfford,
  formatDuration,
  getUpgradeCost,
  getUpgradeDurationSeconds,
} from '../../engine/resourceEngine';
import type { BuildingType, CivilizationId, Resources, VillageBuilding } from '../../types/game';
import { X, Clock, ArrowUpRight, AlertCircle } from 'lucide-react';

interface BuildingModalProps {
  building: VillageBuilding;
  resources: Resources;
  citadelLevel: number;
  civilization: CivilizationId;
  onClose: () => void;
  onUpgrade: (slotId: number, type: BuildingType) => { ok: boolean; error?: string };
}

export const BuildingModal: React.FC<BuildingModalProps> = ({
  building,
  resources,
  citadelLevel,
  civilization,
  onClose,
  onUpgrade,
}) => {
  const [error, setError] = useState<string | null>(null);

  const cfg = BUILDINGS_CONFIG[building.type];
  const targetLevel = building.level + 1;
  const isMaxed = building.level >= cfg.maxLevel;
  const cost = getUpgradeCost(building.type, targetLevel);
  const durationSec = getUpgradeDurationSeconds(building.type, targetLevel, citadelLevel, civilization);
  const affordable = canAfford(resources, cost);

  const handleConfirm = () => {
    const res = onUpgrade(building.slotId, building.type);
    if (!res.ok) {
      setError(res.error ?? 'No se pudo iniciar la obra.');
      return;
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
              Nivel actual: {building.level} / {cfg.maxLevel}
            </span>
            <h2 className="mt-1 text-2xl font-bold text-white">{cfg.name}</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-sm text-slate-300">{cfg.description}</p>

        {!isMaxed ? (
          <>
            <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/90 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-slate-400">
                  Coste para Nivel {targetLevel}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                  <Clock className="h-3.5 w-3.5" /> {formatDuration(durationSec)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { label: 'Madera', need: cost.wood, have: resources.wood },
                  { label: 'Piedra', need: cost.stone, have: resources.stone },
                  { label: 'Metal', need: cost.metal, have: resources.metal },
                  { label: 'Alimento', need: cost.food, have: resources.food },
                ].map((r) => {
                  const enough = r.have >= r.need;
                  return (
                    <div
                      key={r.label}
                      className={`rounded-lg border p-2.5 text-center ${
                        enough ? 'border-slate-800 bg-slate-900' : 'border-red-500/40 bg-red-950/20'
                      }`}
                    >
                      <div className="text-[11px] text-slate-400">{r.label}</div>
                      <div className={`mt-0.5 text-sm font-bold ${enough ? 'text-white' : 'text-red-400'}`}>
                        {r.need.toLocaleString()}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {error && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-950/30 px-3 py-2 text-xs text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={onClose}
                className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirm}
                disabled={!affordable}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-bold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowUpRight className="h-4 w-4" />
                {building.level === 0 ? 'Construir' : `Mejorar a Nivel ${targetLevel}`}
              </button>
            </div>
          </>
        ) : (
          <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 text-center text-sm font-semibold text-emerald-300">
            Este edificio ha alcanzado su nivel máximo.
          </div>
        )}
      </div>
    </div>
  );
};

