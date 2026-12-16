import { FORMATIONS_CONFIG, UNITS_CONFIG } from '../config/units';
import { BIOME_META } from './worldEngine';
import type {
  BattleReport,
  BiomeType,
  CivilizationId,
  FormationType,
  Resources,
  UnitId,
} from '../types/game';

export function getArmyStats(troops: Partial<Record<UnitId, number>>) {
  let totalAttack = 0;
  let totalDefense = 0;
  let totalCarry = 0;
  let totalCount = 0;

  for (const [rawId, count] of Object.entries(troops)) {
    const qty = count ?? 0;
    if (qty <= 0) continue;
    const unit = UNITS_CONFIG[rawId as UnitId];
    totalAttack += unit.attack * qty;
    totalDefense += unit.defense * qty;
    totalCarry += unit.carryCapacity * qty;
    totalCount += qty;
  }

  return { totalAttack, totalDefense, totalCarry, totalCount };
}

export function resolveExpeditionBattle(params: {
  playerCiv: CivilizationId;
  playerFormation: FormationType;
  troopsSent: Partial<Record<UnitId, number>>;
  targetName: string;
  coordinates: { x: number; y: number };
  biome: BiomeType;
  missionType: 'raid' | 'scavenge';
  targetPowerLevel: number;
  potentialLoot: Resources;
}): {
  report: BattleReport;
  survivingTroops: Partial<Record<UnitId, number>>;
} {
  const {
    playerCiv,
    playerFormation,
    troopsSent,
    targetName,
    coordinates,
    biome,
    missionType,
    targetPowerLevel,
    potentialLoot,
  } = params;

  const { totalAttack, totalCarry } = getArmyStats(troopsSent);

  // Formación enemiga determinista según coordenadas
  const formations: FormationType[] = ['shield_wall', 'wedge', 'flank'];
  const enemyFormation =
    formations[Math.abs(coordinates.x * 3 + coordinates.y * 5) % formations.length];

  // Si son Ruinas de Batalla (saqueo sin guarnición), no hay combate duro
  if (missionType === 'scavenge') {
    const capRatio = totalCarry > 0 ? Math.min(1, totalCarry / 1400) : 0.25;
    const lootCaptured: Resources = {
      wood: Math.round(potentialLoot.wood * capRatio),
      stone: Math.round(potentialLoot.stone * capRatio),
      metal: Math.round(potentialLoot.metal * capRatio),
      food: Math.round(potentialLoot.food * capRatio),
    };

    return {
      survivingTroops: { ...troopsSent },
      report: {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        targetName,
        coordinates,
        victory: true,
        playerFormation,
        enemyFormation,
        tacticalVerdict: 'Recolección exitosa entre las ruinas sin resistencia enemiga.',
        troopsSent,
        troopsLost: {},
        lootCaptured,
        unread: true,
      },
    };
  }

  // Ventaja táctica de formación (+25% / -15%)
  const formCfg = FORMATIONS_CONFIG[playerFormation];
  let formationMultiplier = 1.0;
  let tacticalVerdict = 'Choque equilibrado: ambas formaciones mantuvieron su línea.';

  if (formCfg.beats === enemyFormation) {
    formationMultiplier = 1.25;
    tacticalVerdict = `¡Ventaja Táctica (+25%)! Tu ${formCfg.name} superó la formación ${FORMATIONS_CONFIG[enemyFormation].name} enemiga.`;
  } else if (formCfg.losesTo === enemyFormation) {
    formationMultiplier = 0.85;
    tacticalVerdict = `Desventaja Táctica (-15%): la formación ${FORMATIONS_CONFIG[enemyFormation].name} enemiga contrarrestó tu ${formCfg.name}.`;
  }

  // Bono de bioma si coincide con tu civilización
  const biomeBonus = BIOME_META[biome].favoredCiv === playerCiv ? 1.2 : 1.0;
  if (biomeBonus > 1) {
    tacticalVerdict += ` Terreno favorable (${BIOME_META[biome].label}: +20%).`;
  }

  const effectivePlayerPower = Math.max(40, totalAttack * formationMultiplier * biomeBonus);
  const enemyDefensePower = targetPowerLevel * 240;

  const victory = effectivePlayerPower >= enemyDefensePower;
  const ratio = enemyDefensePower / Math.max(1, effectivePlayerPower);
  const casualtyRate = victory
    ? Math.min(0.45, Math.max(0.05, ratio * 0.35))
    : Math.min(0.85, Math.max(0.45, 0.55 + (ratio - 1) * 0.2));

  const survivingTroops: Partial<Record<UnitId, number>> = {};
  const troopsLost: Partial<Record<UnitId, number>> = {};

  for (const [rawId, count] of Object.entries(troopsSent)) {
    const qty = count ?? 0;
    if (qty <= 0) continue;
    const lost = Math.min(qty, Math.floor(qty * casualtyRate));
    const survived = qty - lost;
    if (survived > 0) survivingTroops[rawId as UnitId] = survived;
    if (lost > 0) troopsLost[rawId as UnitId] = lost;
  }

  const survivingCarry = getArmyStats(survivingTroops).totalCarry;
  const totalAvailableLoot =
    potentialLoot.wood + potentialLoot.stone + potentialLoot.metal + potentialLoot.food;
  const carryFactor =
    victory && totalAvailableLoot > 0 ? Math.min(1, survivingCarry / totalAvailableLoot) : 0;

  const lootCaptured: Resources = victory
    ? {
        wood: Math.round(potentialLoot.wood * carryFactor),
        stone: Math.round(potentialLoot.stone * carryFactor),
        metal: Math.round(potentialLoot.metal * carryFactor),
        food: Math.round(potentialLoot.food * carryFactor),
      }
    : { wood: 0, stone: 0, metal: 0, food: 0 };

  return {
    survivingTroops,
    report: {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      targetName,
      coordinates,
      victory,
      playerFormation,
      enemyFormation,
      tacticalVerdict,
      troopsSent,
      troopsLost,
      lootCaptured,
      unread: true,
    },
  };
}
