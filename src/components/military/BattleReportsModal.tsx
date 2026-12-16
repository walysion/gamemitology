import React from 'react';
import { FORMATIONS_CONFIG, UNITS_CONFIG } from '../../config/units';
import type { BattleReport, UnitId } from '../../types/game';
import { ScrollText, Trophy, Skull, X } from 'lucide-react';

interface BattleReportsModalProps {
  reports: BattleReport[];
  onClose: () => void;
}

export const BattleReportsModal: React.FC<BattleReportsModalProps> = ({ reports, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ScrollText className="h-5 w-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">Crónicas de Batalla y Saqueo</h2>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {reports.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">
              Aún no tienes reportes. Recluta tropas y envía una expedición desde el Mapa Mundial.
            </p>
          ) : (
            reports.map((rep) => (
              <div
                key={rep.id}
                className={`rounded-2xl border p-4 ${
                  rep.victory
                    ? 'border-emerald-500/30 bg-emerald-950/15'
                    : 'border-rose-500/30 bg-rose-950/15'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {rep.victory ? (
                      <Trophy className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <Skull className="h-5 w-5 text-rose-400" />
                    )}
                    <h3 className="text-base font-bold text-white">
                      {rep.victory ? 'Victoria en' : 'Derrota en'} {rep.targetName} (
                      {rep.coordinates.x}|{rep.coordinates.y})
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {new Date(rep.timestamp).toLocaleTimeString()}
                  </span>
                </div>

                <p className="mt-2 rounded-lg bg-slate-950/80 px-3 py-2 text-xs text-slate-300">
                  {rep.tacticalVerdict}
                </p>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs">
                    <p className="font-semibold text-slate-400">Tropas Enviadas / Bajas</p>
                    <ul className="mt-1.5 space-y-1">
                      {Object.entries(rep.troopsSent).map(([uid, qty]) => {
                        const lost = rep.troopsLost[uid as UnitId] ?? 0;
                        return (
                          <li key={uid} className="flex justify-between text-slate-200">
                            <span>{UNITS_CONFIG[uid as UnitId].name}</span>
                            <span>
                              {qty} <span className="text-rose-400">(-{lost})</span>
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs">
                    <p className="font-semibold text-slate-400">
                      Formación: {FORMATIONS_CONFIG[rep.playerFormation].name}
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-1.5 text-emerald-300">
                      <span>Madera: +{rep.lootCaptured.wood}</span>
                      <span>Piedra: +{rep.lootCaptured.stone}</span>
                      <span>Metal: +{rep.lootCaptured.metal}</span>
                      <span>Alimento: +{rep.lootCaptured.food}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
