import { BUILDINGS_CONFIG } from '../config/buildings';
import { CIVILIZATIONS } from '../config/civilizations';
import type { BuildingType, CivilizationId, ProductionRates, Resources, Village } from '../types/game';

export function calculateProductionRates(village: Village): ProductionRates {
  const civ = CIVILIZATIONS[village.civilization];
  const rates: ProductionRates = { wood: 15, stone: 15, metal: 10, food: 20 };

  for (const b of village.buildings) {
    if (b.level <= 0) continue;
    const cfg = BUILDINGS_CONFIG[b.type];
    if (cfg.resourceProduced && cfg.baseProduction) {
      const levelOutput = Math.round(cfg.baseProduction * Math.pow(1.28, b.level - 1));
      rates[cfg.resourceProduced] += levelOutput;
    }
  }

  const mult = civ.bonuses.productionMultiplier;
  rates.wood = Math.round(rates.wood * (mult.wood ?? 1));
  rates.stone = Math.round(rates.stone * (mult.stone ?? 1));
  rates.metal = Math.round(rates.metal * (mult.metal ?? 1));
  rates.food = Math.round(rates.food * (mult.food ?? 1));

  return rates;
}

export function calculateMaxStorage(village: Village): number {
  const warehouse = village.buildings.find((b) => b.type === 'warehouse');
  const level = warehouse?.level ?? 1;
  return Math.round(1200 * Math.pow(1.45, level - 1));
}

export function calculateCurrentResources(village: Village, nowMs: number): Resources {
  const elapsedHours = Math.max(0, (nowMs - village.lastUpdatedAt) / 3600000);
  const rates = calculateProductionRates(village);
  const cap = calculateMaxStorage(village);

  return {
    wood: Math.min(cap, village.resources.wood + rates.wood * elapsedHours),
    stone: Math.min(cap, village.resources.stone + rates.stone * elapsedHours),
    metal: Math.min(cap, village.resources.metal + rates.metal * elapsedHours),
    food: Math.min(cap, village.resources.food + rates.food * elapsedHours),
  };
}

export function getUpgradeCost(type: BuildingType, targetLevel: number): Resources {
  const cfg = BUILDINGS_CONFIG[type];
  const scale = Math.pow(cfg.costFactor, targetLevel - 1);
  return {
    wood: Math.round(cfg.baseCost.wood * scale),
    stone: Math.round(cfg.baseCost.stone * scale),
    metal: Math.round(cfg.baseCost.metal * scale),
    food: Math.round(cfg.baseCost.food * scale),
  };
}

export function getUpgradeDurationSeconds(
  type: BuildingType,
  targetLevel: number,
  citadelLevel: number,
  civilization: CivilizationId
): number {
  const cfg = BUILDINGS_CONFIG[type];
  const civ = CIVILIZATIONS[civilization];
  const rawSeconds = cfg.baseTimeSeconds * Math.pow(cfg.timeFactor, targetLevel - 1);
  const citadelReduction = Math.pow(0.95, Math.max(0, citadelLevel - 1));
  return Math.max(4, Math.round((rawSeconds * citadelReduction) / civ.bonuses.buildSpeedMultiplier));
}

export function canAfford(current: Resources, cost: Resources): boolean {
  return (
    current.wood >= cost.wood &&
    current.stone >= cost.stone &&
    current.metal >= cost.metal &&
    current.food >= cost.food
  );
}

export function formatDuration(totalSeconds: number): string {
  const secs = Math.max(0, Math.ceil(totalSeconds));
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}h ${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

