import React from 'react';
import { BUILDINGS_CONFIG } from '../../config/buildings';
import type { VillageBuilding } from '../../types/game';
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
        return { icon: Trees, ring: 'border-emerald-500/40 hover:border-emerald-400', color: 'text-emerald-400' };
      case 'quarry':
        return { icon: Mountain, ring: 'border-amber-500/40 hover:border-amber-400', color: 'text-amber-300' };
      case 'foundry':
        return { icon: Hammer, ring: 'border-sky-500/40 hover:border-sky-400', color: 'text-sky-400' };
      default:
        return { icon: Wheat, ring: 'border-yellow-500/40 hover:border-yellow-400', color: 'text-yellow-400' };
    }
  };

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {fields.map((field) => {
        const cfg = BUILDINGS_CONFIG[field.type];
        const { icon: Icon, ring, color } = getVisuals(field.type);
        const isUpgrading = queuedSlotIds.includes(field.slotId);

        return (
          <button
            key={field.slotId}
            onClick={() => onSelectBuilding(field)}
            className={`group relative flex flex-col items-center justify-between rounded-2xl border bg-slate-900/80 p-5 text-center transition-all hover:-translate-y-0.5 ${ring}`}
          >
            <div className="flex w-full items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500">Parcela #{field.slotId}</span>
              <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-bold text-white">
                Nvl {field.level}
              </span>
            </div>

            <div className="my-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-800 bg-slate-950 transition group-hover:scale-105">
              <Icon className={`h-7 w-7 ${color}`} />
            </div>

            <div>
              <h3 className="text-sm font-bold text-white">{cfg.name}</h3>
              {isUpgrading ? (
                <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-amber-400">
                  <ArrowUpCircle className="h-3.5 w-3.5 animate-bounce" /> Mejorando...
                </span>
              ) : (
                <p className="mt-1 text-xs text-slate-400">Clic para mejorar</p>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
};

