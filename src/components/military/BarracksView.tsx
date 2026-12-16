import React, { useState } from 'react';
import { UNITS_CONFIG } from '../../config/units';
import { canAfford, formatDuration } from '../../engine/resourceEngine';
import type {
  CivilizationConfig,
  Resources,
  TrainingTask,
  UnitId,
} from '../../types/game';
import { Swords, Shield, Backpack, Clock, Lock, Plus, Users } from 'lucide-react';

interface BarracksViewProps {
  civilization: CivilizationConfig;
  barracksLevel: number;
  resources: Resources;
  garrison: Partial<Record<UnitId, number>>;
  trainingQueue: TrainingTask[];
  now: number;
  onTrainUnits: (unitId: UnitId, quantity: number) => { ok: boolean; error?: string };
}

export const BarracksView: React.FC<BarracksViewProps> = ({
  civilization,
  barracksLevel,
  resources,
  garrison,
  trainingQueue,
  now,
  onTrainUnits,
}) => {
  const [quantities, setQuantities] = useState<Partial<Record<UnitId, number>>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const civUnits = Object.values(UNITS_CONFIG).filter(
    (u) => u.civilization === civilization.id
  );

  const handleTrain = (unitId: UnitId) => {
    const qty = Math.max(1, quantities[unitId] ?? 1);
    const res = onTrainUnits(unitId, qty);
    if (!res.ok) {
      setFeedback(res.error ?? 'No se pudo iniciar el entrenamiento.');
    } else {
      setFeedback(null);
    }
  };

  return (
    <div className="space-y-6">
      {barracksLevel === 0 && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-950/25 p-5 text-sm text-amber-200">
          Tu <strong>Campo de Guerreros</strong> aún está en Nivel 0. Ve a{' '}
          <strong>Ciudadela y Panteón</strong> y constrúyelo a Nivel 1 para reclutar tropas.
        </div>
      )}

      {/* Cola de Entrenamiento Activa */}
      {trainingQueue.length > 0 && (
        <div className="rounded-2xl border border-sky-500/30 bg-slate-900/90 p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-400">
            <Users className="h-4 w-4" /> Reclutamiento en Curso ({trainingQueue.length}/3)
          </div>
          <div className="space-y-2.5">
            {trainingQueue.map((task) => {
              const unit = UNITS_CONFIG[task.unitId];
              const totalMs = Math.max(1, task.completesAt - task.startedAt);
              const remainingSec = Math.max(0, (task.completesAt - now) / 1000);
              const pct = Math.min(100, Math.max(0, ((now - task.startedAt) / totalMs) * 100));
              return (
                <div key={task.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white">
                      {task.quantity}x {unit.name}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-amber-400">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDuration(remainingSec)}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-sky-400 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {feedback && (
        <div className="rounded-xl border border-red-500/40 bg-red-950/30 px-4 py-2.5 text-xs text-red-300">
          {feedback}
        </div>
      )}

      {/* Catálogo de Unidades de la Civilización */}
      <div className="grid gap-5 md:grid-cols-3">
        {civUnits.map((unit) => {
          const unlocked = barracksLevel >= unit.requiredBarracksLevel;
          const owned = garrison[unit.id] ?? 0;
          const qty = Math.max(1, quantities[unit.id] ?? 1);
          const totalCost: Resources = {
            wood: unit.cost.wood * qty,
            stone: unit.cost.stone * qty,
            metal: unit.cost.metal * qty,
            food: unit.cost.food * qty,
          };
          const affordable = unlocked && canAfford(resources, totalCost);

          return (
            <div
              key={unit.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 ${
                unlocked
                  ? 'border-slate-800 bg-slate-900/90'
                  : 'border-slate-800/60 bg-slate-950/60 opacity-75'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${civilization.badgeClass}`}>
                    {unit.role}
                  </span>
                  <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-bold text-white">
                    En guarnición: {owned}
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-bold text-white">{unit.name}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{unit.lore}</p>

                {/* Estadísticas */}
                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-center text-xs">
                  <div>
                    <span className="flex items-center justify-center gap-1 text-[10px] text-slate-400">
                      <Swords className="h-3 w-3 text-rose-400" /> Ataque
                    </span>
                    <span className="font-bold text-white">{unit.attack}</span>
                  </div>
                  <div>
                    <span className="flex items-center justify-center gap-1 text-[10px] text-slate-400">
                      <Shield className="h-3 w-3 text-sky-400" /> Defensa
                    </span>
                    <span className="font-bold text-white">{unit.defense}</span>
                  </div>
                  <div>
                    <span className="flex items-center justify-center gap-1 text-[10px] text-slate-400">
                      <Backpack className="h-3 w-3 text-amber-400" /> Carga
                    </span>
                    <span className="font-bold text-white">{unit.carryCapacity}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-slate-800 pt-4">
                {!unlocked ? (
                  <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950 py-2.5 text-xs font-semibold text-slate-400">
                    <Lock className="h-3.5 w-3.5 text-amber-400" />
                    Requiere Campo de Guerreros Nvl {unit.requiredBarracksLevel}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-4 gap-1.5 text-center text-[11px]">
                      <div className="rounded bg-slate-950 py-1 text-emerald-300">
                        M: {totalCost.wood}
                      </div>
                      <div className="rounded bg-slate-950 py-1 text-amber-300">
                        P: {totalCost.stone}
                      </div>
                      <div className="rounded bg-slate-950 py-1 text-sky-300">
                        O: {totalCost.metal}
                      </div>
                      <div className="rounded bg-slate-950 py-1 text-yellow-300">
                        A: {totalCost.food}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={qty}
                        onChange={(e) =>
                          setQuantities({
                            ...quantities,
                            [unit.id]: Math.max(1, Math.min(50, Number(e.target.value) || 1)),
                          })
                        }
                        className="w-20 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-center text-sm font-bold text-white"
                      />
                      <button
                        onClick={() => handleTrain(unit.id)}
                        disabled={!affordable}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" />
                        Reclutar ({formatDuration(unit.trainTimeSeconds * qty)})
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
