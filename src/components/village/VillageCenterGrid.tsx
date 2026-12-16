import React from 'react';
import { BUILDINGS_CONFIG } from '../../config/buildings';
import type { CivilizationConfig, VillageBuilding } from '../../types/game';
import { BuildingArtwork } from '../common/BuildingArtwork';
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
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
            className={`group flex flex-col justify-between overflow-hidden rounded-2xl border text-left shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${
              isMythic
                ? 'border-purple-500/45 bg-gradient-to-br from-slate-900 to-purple-950/30 hover:border-purple-400'
                : 'border-slate-800 bg-slate-900/90 hover:border-slate-600'
            }`}
          >
            <div>
              <div className="relative h-28 w-full overflow-hidden">
                <BuildingArtwork
                  type={b.type}
                  level={b.level}
                  className="h-full w-full transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />

                <div className="absolute right-3 top-2.5">
                  <span
                    className={`rounded-full border px-3 py-0.5 text-xs font-bold backdrop-blur-md ${
                      b.level === 0
                        ? 'border-white/15 bg-slate-950/75 text-slate-300'
                        : 'border-indigo-400/40 bg-indigo-950/80 text-indigo-200'
                    }`}
                  >
                    {b.level === 0 ? 'Sin construir' : `Nivel ${b.level}`}
                  </span>
                </div>

                <div className="absolute bottom-2.5 left-4 flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-slate-950/85 backdrop-blur-md">
                  <Icon
                    className="h-5 w-5"
                    style={{ color: isMythic ? civilization.accentColor : '#c7d2fe' }}
                  />
                </div>
              </div>

              <div className="p-4 pt-2">
                <h3 className="text-base font-bold text-white">{displayName}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                  {isMythic ? civilization.uniqueBuildingDescription : cfg.description}
                </p>
              </div>
            </div>

            <div className="border-t border-slate-800/80 px-4 py-3">
              {isUpgrading ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                  <ArrowUpCircle className="h-3.5 w-3.5 animate-bounce" /> En construccion...
                </span>
              ) : (
                <span className="text-xs font-semibold text-indigo-400 group-hover:text-indigo-300">
                  {b.level === 0 ? 'Construir estructura →' : 'Ampliar al siguiente nivel →'}
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
};
