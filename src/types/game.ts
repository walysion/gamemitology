export type ContinentId = 'americas' | 'europe_med' | 'africa_mideast' | 'asia_oceania';

export type CivilizationId =
  | 'wallmapu'
  | 'inca'
  | 'aztec'
  | 'greece'
  | 'rome'
  | 'norse'
  | 'egypt'
  | 'carthage'
  | 'persia'
  | 'rapanui'
  | 'han'
  | 'japan';

export type ResourceType = 'wood' | 'stone' | 'metal' | 'food';

export interface Resources {
  wood: number;
  stone: number;
  metal: number;
  food: number;
}

export interface ProductionRates {
  wood: number;
  stone: number;
  metal: number;
  food: number;
}

export type BiomeType = 'plains' | 'forest' | 'river' | 'mountain' | 'coast' | 'ruins';

export interface CivilizationConfig {
  id: CivilizationId;
  continent: ContinentId;
  name: string;
  subtitle: string;
  accentColor: string;
  badgeClass: string;
  borderClass: string;
  description: string;
  passiveTitle: string;
  passiveDescription: string;
  uniqueBuildingName: string;
  uniqueBuildingDescription: string;
  favoredBiome: BiomeType;
  bonuses: {
    productionMultiplier: Partial<Resources>;
    buildSpeedMultiplier: number;
    defenseBonus: number;
  };
}

export type BuildingCategory = 'resource' | 'infrastructure' | 'military' | 'mythic';

export type BuildingType =
  | 'lumber_camp'
  | 'quarry'
  | 'foundry'
  | 'farm'
  | 'citadel'
  | 'warehouse'
  | 'barracks'
  | 'wall'
  | 'pantheon_monument';

export interface BuildingConfig {
  type: BuildingType;
  name: string;
  category: BuildingCategory;
  maxLevel: number;
  baseCost: Resources;
  costFactor: number;
  baseTimeSeconds: number;
  timeFactor: number;
  baseProduction?: number;
  resourceProduced?: ResourceType;
  description: string;
}

export interface VillageBuilding {
  slotId: number;
  type: BuildingType;
  level: number;
  area: 'fields' | 'center';
}

export interface ConstructionTask {
  id: string;
  slotId: number;
  buildingType: BuildingType;
  targetLevel: number;
  startedAt: number;
  completesAt: number;
}

export type UnitId = string;

export interface UnitConfig {
  id: UnitId;
  civilization: CivilizationId;
  name: string;
  role: 'Vanguardia' | 'Choque / Movilidad' | 'Místico / Asedio';
  attack: number;
  defense: number;
  carryCapacity: number;
  trainTimeSeconds: number;
  requiredBarracksLevel: number;
  cost: Resources;
  lore: string;
}

export interface TrainingTask {
  id: string;
  unitId: UnitId;
  quantity: number;
  startedAt: number;
  completesAt: number;
}

export type FormationType = 'shield_wall' | 'wedge' | 'flank';

export interface WorldTile {
  x: number;
  y: number;
  biome: BiomeType;
  occupant?: {
    type: 'player' | 'npc_village' | 'battle_ruins';
    name: string;
    civilization?: CivilizationId;
    powerLevel: number;
    lootEstimate: Resources;
  };
}

export interface ExpeditionTask {
  id: string;
  targetX: number;
  targetY: number;
  targetName: string;
  targetBiome: BiomeType;
  targetPowerLevel: number;
  missionType: 'raid' | 'scavenge';
  formation: FormationType;
  troopsSent: Partial<Record<UnitId, number>>;
  startedAt: number;
  arrivesAt: number;
  returnsAt: number;
  potentialLoot: Resources;
}

export interface BattleReport {
  id: string;
  timestamp: number;
  targetName: string;
  coordinates: { x: number; y: number };
  victory: boolean;
  playerFormation: FormationType;
  enemyFormation: FormationType;
  tacticalVerdict: string;
  troopsSent: Partial<Record<UnitId, number>>;
  troopsLost: Partial<Record<UnitId, number>>;
  lootCaptured: Resources;
  unread: boolean;
}

export interface Village {
  id: string;
  name: string;
  civilization: CivilizationId;
  coordinates: { x: number; y: number };
  resources: Resources;
  maxStorage: number;
  lastUpdatedAt: number;
  buildings: VillageBuilding[];
  constructionQueue: ConstructionTask[];
  garrison: Partial<Record<UnitId, number>>;
  trainingQueue: TrainingTask[];
  expeditions: ExpeditionTask[];
  battleReports: BattleReport[];
  nightShieldHours: { startHour: number; duration: number };
}
