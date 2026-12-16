import React from 'react';
import { BUILDINGS_CONFIG } from '../../config/buildings';
import type { CivilizationConfig, VillageBuilding } from '../../types/game';
import { Landmark, Warehouse, Swords, Shield, Sparkles, ArrowUpCircle } from 'lucide-react';

interface VillageCenterGridProps {
  buildings: VillageBuilding[];
  civilization: CivilizationConfig;
  queuedSlotIds: number[];
  onSelectBuilding: (building: VillageBuilding) => void;
}

export const VillageCenterGrid: React.FC<VillageCenterGridProps> = ({
  buildings,
  civilization,
  queuedSlotIds,
  onSelectBuilding,
}) => {
  const centerBuildings = buildings.filter((b) => b.area === 'center');

  const getIcon = (type: VillageBuilding['type']) => {
    switch (type) {
      case 'citadel':
        return Landmark;
      case 'warehouse':
        return Warehouse;
      case 'barracks':
        return Swords;
      case 'wall':
        return Shield;
      default:
        return Sparkles;
    }
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {centerBuildings.map((b) => {
        const cfg = BUILDINGS_CONFIG[b.type];
        const Icon = getIcon(b.type);
        const isMythic = b.type === 'pantheon_monument';
        const displayName = isMythic ? civilization.uniqueBuildingName : cfg.name;
        const isUpgrading = queuedSlotIds.includes(b.slotId);

        return (
          <button
            key={b.slotId}
            onClick={() => onSelectBuilding(b)}
            className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition-all hover:-translate-y-0.5 ${
              isMythic
                ? 'border-purple-500/40 bg-gradient-to-br from-slate-900 to-purple-950/20 hover:border-purple-400'
                : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-800 bg-slate-950">
                <Icon className="h-6 w-6" style={{ color: isMythic ? civilization.accentColor : '#94a3b8' }} />
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  b.level === 0 ? 'bg-slate-800 text-slate-400' : 'bg-indigo-500/20 text-indigo-300'
                }`}
              >
                {b.level === 0 ? 'Sin construir' : `Nivel ${b.level}`}
              </span>
            </div>

            <div className="mt-4">
              <h3 className="text-base font-bold text-white">{displayName}</h3>
              <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                {isMythic ? civilization.uniqueBuildingDescription : cfg.description}
              </p>
            </div>

            <div className="mt-4 border-t border-slate-800/80 pt-3">
              {isUpgrading ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                  <ArrowUpCircle className="h-3.5 w-3.5 animate-bounce" /> En construccion...
                </span>
              ) : (
                <span className="text-xs font-medium text-indigo-400">
                  {b.level === 0 ? 'Construir estructura' : 'Ampliar al siguiente nivel'}
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
};

