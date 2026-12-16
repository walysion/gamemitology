import React from 'react';
import { BUILDINGS_CONFIG } from '../../config/buildings';
import type { VillageBuilding } from '../../types/game';
import { BuildingArtwork } from '../common/BuildingArtwork';
import { Trees, Mountain, Hammer, Wheat, ArrowUpCircle } from 'lucide-react';

interface ResourceFieldsGridProps {
  buildings: VillageBuilding[];
  queuedSlotIds: number[];
  onSelectBuilding: (building: VillageBuilding) => void;
}

export const ResourceFieldsGrid: React.FC<ResourceFieldsGridProps> = ({
  buildings,
  queuedSlotIds,
  onSelectBuilding,
}) => {
  const fields = buildings.filter((b) => b.area === 'fields');

  const getVisuals = (type: VillageBuilding['type']) => {
    switch (type) {
      case 'lumber_camp':
        return { icon: Trees, ring: 'border-emerald-500/35 hover:border-emerald-400', color: 'text-emerald-300' };
      case 'quarry':
        return { icon: Mountain, ring: 'border-amber-500/35 hover:border-amber-400', color: 'text-amber-300' };
      case 'foundry':
        return { icon: Hammer, ring: 'border-sky-500/35 hover:border-sky-400', color: 'text-sky-300' };
      default:
        return { icon: Wheat, ring: 'border-yellow-500/35 hover:border-yellow-400', color: 'text-yellow-300' };
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {fields.map((field) => {
        const cfg = BUILDINGS_CONFIG[field.type];
        const { icon: Icon, ring, color } = getVisuals(field.type);
        const isUpgrading = queuedSlotIds.includes(field.slotId);

        return (
          <button
            key={field.slotId}
            onClick={() => onSelectBuilding(field)}
            className={`group relative overflow-hidden rounded-2xl border bg-slate-900/90 text-left shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${ring}`}
          >
            {/* Cabecera Ilustrada */}
            <div className="relative h-28 w-full overflow-hidden">
              <BuildingArtwork
                type={field.type}
                level={field.level}
                className="h-full w-full transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

              <div className="absolute left-3 right-3 top-2.5 flex items-center justify-between">
                <span className="rounded-lg bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-slate-300 backdrop-blur-md">
                  Parcela #{field.slotId}
                </span>
                <span className="rounded-full border border-white/20 bg-slate-950/75 px-2.5 py-0.5 text-xs font-bold text-white backdrop-blur-md">
                  Nivel {field.level}
                </span>
              </div>

              <div className="absolute bottom-2.5 left-3 flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-slate-950/80 backdrop-blur-md">
                <Icon className={`h-4 w-4 ${color}`} />
              </div>
            </div>

            {/* Pie de tarjeta */}
            <div className="p-4 pt-2.5">
              <h3 className="text-sm font-bold text-white">{cfg.name}</h3>
              {isUpgrading ? (
                <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-amber-400">
                  <ArrowUpCircle className="h-3.5 w-3.5 animate-bounce" /> Ampliando...
                </span>
              ) : (
                <p className="mt-1 text-xs text-slate-400 group-hover:text-slate-200">
                  Gestionar y mejorar →
                </p>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
};
