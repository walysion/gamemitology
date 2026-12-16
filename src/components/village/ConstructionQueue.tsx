import React from 'react';
import { BUILDINGS_CONFIG } from '../../config/buildings';
import { formatDuration } from '../../engine/resourceEngine';
import type { ConstructionTask } from '../../types/game';
import { Clock, Hammer } from 'lucide-react';

interface ConstructionQueueProps {
  queue: ConstructionTask[];
  now: number;
}

export const ConstructionQueue: React.FC<ConstructionQueueProps> = ({ queue, now }) => {
  if (queue.length === 0) return null;

  return (
    <div className="mb-6 rounded-2xl border border-amber-500/30 bg-slate-900/90 p-4">
      <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
        <Hammer className="h-4 w-4" /> Obras en curso ({queue.length}/2)
      </div>

      <div className="space-y-3">
        {queue.map((task) => {
          const cfg = BUILDINGS_CONFIG[task.buildingType];
          const totalMs = Math.max(1, task.completesAt - task.startedAt);
          const remainingSec = Math.max(0, (task.completesAt - now) / 1000);
          const progress = Math.min(100, Math.max(0, ((now - task.startedAt) / totalMs) * 100));

          return (
            <div key={task.id} className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-white">
                  {cfg.name} <span className="text-amber-400">- Nivel {task.targetLevel}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-amber-400" />
                  {formatDuration(remainingSec)}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

