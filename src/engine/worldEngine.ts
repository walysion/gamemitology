import { CIVILIZATIONS } from '../config/civilizations';
import type { RemotePlayerVillage } from '../lib/supabaseSync';
import type { BiomeType, CivilizationId, Village, WorldTile } from '../types/game';

export const BIOME_META: Record<
  BiomeType,
  {
    label: string;
    bgClass: string;
    borderClass: string;
    tacticalEffect: string;
    favoredCiv?: CivilizationId;
  }
> = {
  plains: {
    label: 'Llanura Fértil',
    bgClass: 'bg-slate-900/90 hover:bg-slate-800/90',
    borderClass: 'border-slate-800',
    tacticalEffect: 'Terreno abierto: movimiento estándar y ventaja para Roma y Persia.',
  },
  forest: {
    label: 'Bosque Ancestral',
    bgClass: 'bg-emerald-950/60 hover:bg-emerald-900/70',
    borderClass: 'border-emerald-800/60',
    tacticalEffect: 'Cobertura densa: +20% eficacia táctica para Wallmapu.',
    favoredCiv: 'wallmapu',
  },
  river: {
    label: 'Valle Fluvial',
    bgClass: 'bg-amber-950/45 hover:bg-amber-900/55',
    borderClass: 'border-amber-700/50',
    tacticalEffect: 'Tierras irrigadas: +20% eficacia táctica para Kemet, Mexica y Han.',
    favoredCiv: 'egypt',
  },
  mountain: {
    label: 'Cumbre Rocosa',
    bgClass: 'bg-sky-950/55 hover:bg-sky-900/65',
    borderClass: 'border-sky-800/60',
    tacticalEffect: 'Posición elevada: +20% defensa para Helenos, Inca y Yamato.',
    favoredCiv: 'greece',
  },
  coast: {
    label: 'Acantilado del Mana',
    bgClass: 'bg-purple-950/55 hover:bg-purple-900/65',
    borderClass: 'border-purple-800/60',
    tacticalEffect: 'Corrientes marítimas: +20% eficacia para Rapa Nui, Cartago y Nórdicos.',
    favoredCiv: 'rapanui',
  },
  ruins: {
    label: 'Campo de Ruinas',
    bgClass: 'bg-rose-950/45 hover:bg-rose-900/60',
    borderClass: 'border-rose-700/60',
    tacticalEffect: 'Vestigios antiguos: saqueable con tropas sin guarnición.',
  },
};

function hashCoords(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function getWorldTile(
  x: number,
  y: number,
  playerVillage: Village,
  remoteVillages: RemotePlayerVillage[] = []
): WorldTile {
  if (x === playerVillage.coordinates.x && y === playerVillage.coordinates.y) {
    return {
      x,
      y,
      biome: 'plains',
      occupant: {
        type: 'player',
        name: playerVillage.name,
        civilization: playerVillage.civilization,
        powerLevel: 1,
        lootEstimate: { wood: 0, stone: 0, metal: 0, food: 0 },
      },
    };
  }

  const remotePlayer = remoteVillages.find((rv) => rv.coord_x === x && rv.coord_y === y);
  if (remotePlayer) {
    return {
      x,
      y,
      biome: 'plains',
      occupant: {
        type: 'npc_village',
        name: `${remotePlayer.name} (${remotePlayer.owner_username ?? 'Jugador'})`,
        civilization: remotePlayer.civilization,
        powerLevel: 3,
        lootEstimate: { wood: 650, stone: 600, metal: 550, food: 700 },
      },
    };
  }

  const h = hashCoords(x, y);
  const h2 = hashCoords(x + 99, y - 47);

  let biome: BiomeType = 'plains';
  if (h < 0.22) biome = 'forest';
  else if (h < 0.38) biome = 'river';
  else if (h < 0.54) biome = 'mountain';
  else if (h < 0.68) biome = 'coast';
  else if (h < 0.74) biome = 'ruins';

  if (biome === 'ruins') {
    const scale = Math.round(180 + h2 * 420);
    return {
      x,
      y,
      biome,
      occupant: {
        type: 'battle_ruins',
        name: 'Reliquias de Guerra Antigua',
        powerLevel: 1,
        lootEstimate: {
          wood: scale,
          stone: Math.round(scale * 0.9),
          metal: Math.round(scale * 1.1),
          food: Math.round(scale * 0.6),
        },
      },
    };
  }

  if (h2 > 0.86) {
    const allCivIds = Object.keys(CIVILIZATIONS) as CivilizationId[];
    const civ = allCivIds[Math.floor(hashCoords(x * 3, y * 5) * allCivIds.length)];
    const civShort = CIVILIZATIONS[civ].name.split(' ')[0];
    const dist = getDistance(playerVillage.coordinates, { x, y });
    const powerLevel = Math.max(1, Math.min(10, Math.ceil(dist / 5)));
    const baseLoot = 220 * powerLevel;

    return {
      x,
      y,
      biome,
      occupant: {
        type: 'npc_village',
        name: `Bastión ${civShort} #${Math.abs(x * 10 + y)}`,
        civilization: civ,
        powerLevel,
        lootEstimate: {
          wood: baseLoot,
          stone: Math.round(baseLoot * 0.95),
          metal: Math.round(baseLoot * 0.8),
          food: Math.round(baseLoot * 1.15),
        },
      },
    };
  }

  return { x, y, biome };
}

export function getDistance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.round(Math.sqrt(dx * dx + dy * dy) * 10) / 10;
}

export function getExpeditionOneWaySeconds(distance: number): number {
  return Math.max(8, Math.round(8 + distance * 2.5));
}
