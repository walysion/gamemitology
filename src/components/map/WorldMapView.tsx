import React, { useState } from 'react';
import { CIVILIZATIONS } from '../../config/civilizations';
import { FORMATIONS_CONFIG, UNITS_CONFIG } from '../../config/units';
import { formatDuration } from '../../engine/resourceEngine';
import {
  BIOME_META,
  getDistance,
  getExpeditionOneWaySeconds,
  getWorldTile,
} from '../../engine/worldEngine';
import type { RemotePlayerVillage } from '../../lib/supabaseSync';
import type {
  ExpeditionTask,
  FormationType,
  UnitId,
  Village,
  WorldTile,
} from '../../types/game';
import { PantheonCrest } from '../common/PantheonCrest';
import {
  Compass,
  Navigation,
  Swords,
  Sparkles,
  Trees,
  Waves,
  Mountain,
  Flame,
  Castle,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Clock,
  RefreshCw,
} from 'lucide-react';

interface WorldMapViewProps {
  village: Village;
  remoteVillages: RemotePlayerVillage[];
  now: number;
  onRefreshWorld: () => void;
  onLaunchExpedition: (
    tile: WorldTile,
    formation: FormationType,
    troops: Partial<Record<UnitId, number>>
  ) => { ok: boolean; error?: string };
}

export const WorldMapView: React.FC<WorldMapViewProps> = ({
  village,
  remoteVillages,
  now,
  onRefreshWorld,
  onLaunchExpedition,
}) => {
  const [center, setCenter] = useState<{ x: number; y: number }>(village.coordinates);
  const [selectedTile, setSelectedTile] = useState<WorldTile>(() =>
    getWorldTile(village.coordinates.x, village.coordinates.y, village, remoteVillages)
  );
  const [formation, setFormation] = useState<FormationType>('wedge');
  const [troopsToSend, setTroopsToSend] = useState<Partial<Record<UnitId, number>>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const radius = 3;
  const rows: WorldTile[][] = [];
  for (let dy = -radius; dy <= radius; dy++) {
    const row: WorldTile[] = [];
    for (let dx = -radius; dx <= radius; dx++) {
      row.push(getWorldTile(center.x + dx, center.y + dy, village, remoteVillages));
    }
    rows.push(row);
  }

  const moveCamera = (dx: number, dy: number) => {
    setCenter((prev) => ({
      x: Math.max(-40, Math.min(40, prev.x + dx)),
      y: Math.max(-40, Math.min(40, prev.y + dy)),
    }));
  };

  const renderBiomeIcon = (biome: WorldTile['biome']) => {
    switch (biome) {
      case 'forest':
        return <Trees className="h-3.5 w-3.5 text-emerald-400/70" />;
      case 'river':
        return <Waves className="h-3.5 w-3.5 text-amber-400/70" />;
      case 'mountain':
        return <Mountain className="h-3.5 w-3.5 text-sky-400/70" />;
      case 'coast':
        return <Sparkles className="h-3.5 w-3.5 text-purple-400/70" />;
      case 'ruins':
        return <Flame className="h-4 w-4 text-rose-400" />;
      default:
        return null;
    }
  };

  const distance = getDistance(village.coordinates, { x: selectedTile.x, y: selectedTile.y });
  const oneWaySec = getExpeditionOneWaySeconds(distance);
  const selectedBiomeMeta = BIOME_META[selectedTile.biome];
  const isFavored = selectedBiomeMeta.favoredCiv === village.civilization;

  const availableUnits = Object.entries(village.garrison).filter(([, qty]) => (qty ?? 0) > 0);

  const selectAllAvailable = () => {
    const all: Partial<Record<UnitId, number>> = {};
    for (const [uid, qty] of availableUnits) {
      all[uid as UnitId] = qty ?? 0;
    }
    setTroopsToSend(all);
  };

  const handleAction = () => {
    const res = onLaunchExpedition(selectedTile, formation, troopsToSend);
    if (!res.ok) {
      setFeedback(res.error ?? 'No se pudo enviar la expedición.');
    } else {
      setTroopsToSend({});
      setFeedback('¡Expedición en marcha! Recibirás el reporte al llegar.');
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 shadow-xl">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-indigo-400" />
              <h2 className="text-lg font-bold text-white">
                Sector ({center.x} | {center.y})
              </h2>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={onRefreshWorld}
                title="Sincronizar jugadores del mapa"
                className="rounded-lg border border-slate-800 bg-slate-950 p-1.5 text-slate-300 hover:border-indigo-500"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
              <button
                onClick={() => setCenter(village.coordinates)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                <Crosshair className="h-3.5 w-3.5 text-indigo-400" />
                Mi Aldea
              </button>
              <button
                onClick={() => moveCamera(-2, 0)}
                className="rounded-lg border border-slate-800 bg-slate-950 p-1.5 text-slate-300 hover:border-slate-600"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => moveCamera(0, -2)}
                className="rounded-lg border border-slate-800 bg-slate-950 p-1.5 text-slate-300 hover:border-slate-600"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
              <button
                onClick={() => moveCamera(0, 2)}
                className="rounded-lg border border-slate-800 bg-slate-950 p-1.5 text-slate-300 hover:border-slate-600"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
              <button
                onClick={() => moveCamera(2, 0)}
                className="rounded-lg border border-slate-800 bg-slate-950 p-1.5 text-slate-300 hover:border-slate-600"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {rows.flat().map((tile) => {
              const isSelected = tile.x === selectedTile.x && tile.y === selectedTile.y;
              const meta = BIOME_META[tile.biome];
              const occ = tile.occupant;
              const occCiv = occ?.civilization ? CIVILIZATIONS[occ.civilization] : null;

              return (
                <button
                  key={`${tile.x}_${tile.y}`}
                  onClick={() => setSelectedTile(tile)}
                  className={`relative flex aspect-square flex-col items-center justify-between rounded-xl border p-1.5 transition-all ${
                    meta.bgClass
                  } ${
                    isSelected
                      ? 'scale-105 border-white ring-2 ring-indigo-500/60'
                      : meta.borderClass
                  }`}
                >
                  <span className="self-start font-mono text-[9px] text-slate-400">
                    {tile.x},{tile.y}
                  </span>

                  <div className="my-auto flex items-center justify-center">
                    {occ?.type === 'player' ? (
                      <div className="rounded-lg bg-indigo-600/30 p-1 ring-1 ring-indigo-400">
                        <Castle className="h-5 w-5 text-white" />
                      </div>
                    ) : occ?.type === 'npc_village' && occCiv ? (
                      <div
                        className="rounded-lg p-1"
                        style={{ backgroundColor: `${occCiv.accentColor}25` }}
                      >
                        <Castle className="h-4 w-4" style={{ color: occCiv.accentColor }} />
                      </div>
                    ) : (
                      renderBiomeIcon(tile.biome)
                    )}
                  </div>

                  <span className="w-full truncate text-center text-[9px] font-semibold text-slate-300">
                    {occ
                      ? occ.type === 'player'
                        ? 'TÚ'
                        : occ.type === 'battle_ruins'
                        ? 'Ruinas'
                        : `Nvl ${occ.powerLevel}`
                      : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Inspector de Coordenada */}
      <div className="space-y-5 lg:col-span-5">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
          <div className="flex items-center justify-between">
            <span className="rounded-md bg-slate-800 px-2.5 py-1 font-mono text-xs text-slate-300">
              Coordenada ({selectedTile.x} | {selectedTile.y})
            </span>
            <span className="text-xs text-slate-400">Distancia: {distance} leguas</span>
          </div>

          <h3 className="mt-3 text-xl font-bold text-white">
            {selectedTile.occupant ? selectedTile.occupant.name : selectedBiomeMeta.label}
          </h3>

          <div
            className={`mt-3 rounded-xl border p-3 text-xs ${
              isFavored
                ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                : 'border-slate-800 bg-slate-950/70 text-slate-400'
            }`}
          >
            <p className="font-semibold text-white">
              Bioma: {selectedBiomeMeta.label} {isFavored && '★ (Afinidad de tu Panteón)'}
            </p>
            <p className="mt-1">{selectedBiomeMeta.tacticalEffect}</p>
          </div>

          {selectedTile.occupant && selectedTile.occupant.type !== 'player' && (
            <div className="mt-4 space-y-4">
              {selectedTile.occupant.civilization && (
                <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3">
                  <PantheonCrest
                    civilization={selectedTile.occupant.civilization}
                    className="h-10 w-10"
                  />
                  <div>
                    <p className="text-xs font-bold text-white">
                      {CIVILIZATIONS[selectedTile.occupant.civilization].name}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Guarnición Nivel {selectedTile.occupant.powerLevel}
                    </p>
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
                <p className="mb-2 text-[11px] font-bold uppercase text-slate-400">
                  1. Formación Táctica
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {Object.values(FORMATIONS_CONFIG).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFormation(f.id)}
                      className={`rounded-lg border px-2 py-2 text-[11px] font-bold transition ${
                        formation === f.id
                          ? 'border-indigo-400 bg-indigo-600/30 text-white'
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                      }`}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-[11px] text-slate-400">
                  {FORMATIONS_CONFIG[formation].description}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase text-slate-400">
                    2. Tropas a Enviar
                  </p>
                  {availableUnits.length > 0 && (
                    <button
                      type="button"
                      onClick={selectAllAvailable}
                      className="text-[11px] font-semibold text-indigo-400 hover:underline"
                    >
                      Seleccionar todas
                    </button>
                  )}
                </div>

                {availableUnits.length === 0 ? (
                  <p className="text-xs text-amber-300">
                    No tienes tropas en guarnición. Reclútalas en <strong>Cuartel y Ejército</strong>.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {availableUnits.map(([uid, maxQty]) => {
                      const unit = UNITS_CONFIG[uid as UnitId];
                      const val = troopsToSend[uid as UnitId] ?? 0;
                      return (
                        <div
                          key={uid}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="text-slate-200">
                            {unit.name} <span className="text-slate-500">(Disp: {maxQty})</span>
                          </span>
                          <input
                            type="number"
                            min={0}
                            max={maxQty}
                            value={val}
                            onChange={(e) =>
                              setTroopsToSend({
                                ...troopsToSend,
                                [uid]: Math.max(
                                  0,
                                  Math.min(maxQty ?? 0, Number(e.target.value) || 0)
                                ),
                              })
                            }
                            className="w-16 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-center font-bold text-white"
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                onClick={handleAction}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-indigo-500"
              >
                <Swords className="h-4 w-4" />
                {selectedTile.occupant.type === 'battle_ruins'
                  ? `Enviar Expedición (${formatDuration(oneWaySec)} ida)`
                  : `Lanzar Ataque (${formatDuration(oneWaySec)} ida)`}
              </button>
            </div>
          )}

          {feedback && (
            <p className="mt-3 rounded-lg bg-indigo-950/60 px-3 py-2 text-xs text-indigo-200">
              {feedback}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-400">
            <Navigation className="h-4 w-4" /> Expediciones en Marcha ({village.expeditions.length}/2)
          </div>

          {village.expeditions.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">No hay tropas fuera de la aldea.</p>
          ) : (
            <div className="mt-3 space-y-3">
              {village.expeditions.map((exp: ExpeditionTask) => {
                const isReturning = now >= exp.arrivesAt;
                const remaining = Math.max(0, (exp.returnsAt - now) / 1000);
                return (
                  <div
                    key={exp.id}
                    className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between font-semibold text-white">
                      <span>
                        {exp.targetName} ({exp.targetX}|{exp.targetY})
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-amber-400">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDuration(remaining)}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Formación:{' '}
                      <strong className="text-slate-200">
                        {FORMATIONS_CONFIG[exp.formation].name}
                      </strong>{' '}
                      ·{' '}
                      <span className={isReturning ? 'text-emerald-400' : 'text-sky-400'}>
                        {isReturning ? 'Regresando con tropas sobrevivientes' : 'Marchando al objetivo'}
                      </span>
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
