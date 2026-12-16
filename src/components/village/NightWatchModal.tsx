import React, { useState } from 'react';
import { ShieldCheck, Moon, X } from 'lucide-react';

interface NightWatchModalProps {
  currentStartHour: number;
  duration: number;
  onClose: () => void;
  onSave: (startHour: number) => void;
}

export const NightWatchModal: React.FC<NightWatchModalProps> = ({
  currentStartHour,
  duration,
  onClose,
  onSave,
}) => {
  const [startHour, setStartHour] = useState(currentStartHour);
  const endHour = (startHour + duration) % 24;

  const formatHour = (h: number) => `${h.toString().padStart(2, '0')}:00`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-emerald-500/30 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-emerald-500/20 p-2 text-emerald-400">
              <Moon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Guardia Nocturna</h2>
              <p className="text-xs text-slate-400">Protección diaria anti-insomnio ({duration}h)</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-slate-300">
          Durante tu ventana de descanso elegida, tus tropas entran automáticamente en evasión táctica y tus murallas reciben un <strong className="text-emerald-400">+150% de defensa</strong>.
        </p>

        <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950 p-4">
          <label className="block text-xs font-semibold text-slate-300">
            Hora de inicio del escudo (Hora del Servidor)
          </label>
          <input
            type="range"
            min={0}
            max={23}
            value={startHour}
            onChange={(e) => setStartHour(Number(e.target.value))}
            className="mt-3 w-full accent-emerald-500"
          />
          <div className="mt-2 flex items-center justify-between font-mono text-sm font-bold text-emerald-400">
            <span>Inicio: {formatHour(startHour)}</span>
            <span>Fin: {formatHour(endHour)}</span>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            Cancelar
          </button>
          <button
            onClick={() => {
              onSave(startHour);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
          >
            <ShieldCheck className="h-4 w-4" />
            Guardar Horario
          </button>
        </div>
      </div>
    </div>
  );
};
