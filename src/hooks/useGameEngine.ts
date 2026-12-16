import { useState, useEffect, useCallback } from 'react';
import { CIVILIZATIONS } from '../config/civilizations';
import { UNITS_CONFIG } from '../config/units';
import { resolveExpeditionBattle } from '../engine/combatEngine';
import {
  calculateCurrentResources,
  calculateMaxStorage,
  calculateProductionRates,
  canAfford,
  getUpgradeCost,
  getUpgradeDurationSeconds,
} from '../engine/resourceEngine';
import { BIOME_META, getDistance, getExpeditionOneWaySeconds } from '../engine/worldEngine';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  fetchAllWorldVillages,
  fetchUserVillage,
  upsertUserVillage,
  type RemotePlayerVillage,
} from '../lib/supabaseSync';
import type {
  BattleReport,
  BuildingType,
  CivilizationId,
  FormationType,
  Resources,
  UnitId,
  Village,
  VillageBuilding,
  WorldTile,
} from '../types/game';

const STORAGE_KEY = 'choque_panteones_v4_village';

function createInitialVillage(name: string, civilization: CivilizationId): Village {
  const initialBuildings: VillageBuilding[] = [
    { slotId: 1, type: 'lumber_camp', level: 1, area: 'fields' },
    { slotId: 2, type: 'lumber_camp', level: 1, area: 'fields' },
    { slotId: 3, type: 'quarry', level: 1, area: 'fields' },
    { slotId: 4, type: 'quarry', level: 1, area: 'fields' },
    { slotId: 5, type: 'foundry', level: 1, area: 'fields' },
    { slotId: 6, type: 'farm', level: 2, area: 'fields' },
    { slotId: 7, type: 'farm', level: 1, area: 'fields' },
    { slotId: 8, type: 'farm', level: 1, area: 'fields' },
    { slotId: 101, type: 'citadel', level: 1, area: 'center' },
    { slotId: 102, type: 'warehouse', level: 1, area: 'center' },
    { slotId: 103, type: 'barracks', level: 1, area: 'center' },
    { slotId: 104, type: 'wall', level: 0, area: 'center' },
    { slotId: 105, type: 'pantheon_monument', level: 0, area: 'center' },
  ];

  const starterUnitMap: Record<CivilizationId, UnitId> = {
    greece: 'hoplite',
    egypt: 'anubis_guard',
    wallmapu: 'kona_warrior',
    rapanui: 'matatoa',
  };

  return {
    id: crypto.randomUUID(),
    name: name.trim() || 'Nueva Polis',
    civilization,
    coordinates: {
      x: Math.floor(Math.random() * 41) - 20,
      y: Math.floor(Math.random() * 41) - 20,
    },
    resources: { wood: 750, stone: 750, metal: 650, food: 800 },
    maxStorage: 1200,
    lastUpdatedAt: Date.now(),
    buildings: initialBuildings,
    constructionQueue: [],
    garrison: { [starterUnitMap[civilization]]: 6 },
    trainingQueue: [],
    expeditions: [],
    battleReports: [],
    nightShieldHours: { startHour: 1, duration: 7 },
  };
}

export function useGameEngine() {
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [remoteVillages, setRemoteVillages] = useState<RemotePlayerVillage[]>([]);

  const [village, setVillage] = useState<Village | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved) as Village;
      return {
        ...parsed,
        garrison: parsed.garrison ?? {},
        trainingQueue: parsed.trainingQueue ?? [],
        expeditions: parsed.expeditions ?? [],
        battleReports: parsed.battleReports ?? [],
      };
    } catch {
      return null;
    }
  });

  const [now, setNow] = useState<number>(() => Date.now());
  const [liveResources, setLiveResources] = useState<Resources>({
    wood: 0,
    stone: 0,
    metal: 0,
    food: 0,
  });

  const refreshWorld = useCallback(async () => {
    const list = await fetchAllWorldVillages();
    setRemoteVillages(list);
  }, []);

  // Escuchar sesión de Supabase
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null;
      setUserId(u?.id ?? null);
      setUserEmail(u?.email ?? null);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUserId(u?.id ?? null);
      setUserEmail(u?.email ?? null);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  // Cargar aldea remota si el usuario inicia sesión
  useEffect(() => {
    if (!userId) return;
    fetchUserVillage(userId).then((remote) => {
      if (remote && remote.id && remote.civilization && remote.name && remote.coordinates) {
        setVillage((prev) => {
          const base = prev ?? createInitialVillage(remote.name!, remote.civilization!);
          return {
            ...base,
            ...remote,
            resources: remote.resources ?? base.resources,
            buildings: remote.buildings ?? base.buildings,
          };
        });
      }
      refreshWorld();
    });
  }, [userId, refreshWorld]);

  useEffect(() => {
    if (!village) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(village));
    if (userId) {
      upsertUserVillage(userId, village);
    }
  }, [village, userId]);

  useEffect(() => {
    if (!village) return;

    const tick = () => {
      const currentNow = Date.now();
      setNow(currentNow);
      setLiveResources(calculateCurrentResources(village, currentNow));

      const completedBuilds = village.constructionQueue.filter((t) => t.completesAt <= currentNow);
      const completedTraining = (village.trainingQueue ?? []).filter(
        (t) => t.completesAt <= currentNow
      );
      const returnedExpeditions = (village.expeditions ?? []).filter(
        (e) => e.returnsAt <= currentNow
      );

      if (
        completedBuilds.length > 0 ||
        completedTraining.length > 0 ||
        returnedExpeditions.length > 0
      ) {
        setVillage((prev) => {
          if (!prev) return prev;
          const settled = calculateCurrentResources(prev, currentNow);
          const cap = calculateMaxStorage(prev);

          const updatedBuildings = prev.buildings.map((b) => {
            const doneTask = completedBuilds.find((t) => t.slotId === b.slotId);
            return doneTask ? { ...b, level: doneTask.targetLevel } : b;
          });

          const updatedGarrison = { ...(prev.garrison ?? {}) };
          for (const task of completedTraining) {
            updatedGarrison[task.unitId] = (updatedGarrison[task.unitId] ?? 0) + task.quantity;
          }

          let lootWood = 0;
          let lootStone = 0;
          let lootMetal = 0;
          let lootFood = 0;
          const newReports: BattleReport[] = [];

          for (const exp of returnedExpeditions) {
            const outcome = resolveExpeditionBattle({
              playerCiv: prev.civilization,
              playerFormation: exp.formation,
              troopsSent: exp.troopsSent,
              targetName: exp.targetName,
              coordinates: { x: exp.targetX, y: exp.targetY },
              biome: exp.targetBiome,
              missionType: exp.missionType,
              targetPowerLevel: exp.targetPowerLevel,
              potentialLoot: exp.potentialLoot,
            });

            newReports.push(outcome.report);
            lootWood += outcome.report.lootCaptured.wood;
            lootStone += outcome.report.lootCaptured.stone;
            lootMetal += outcome.report.lootCaptured.metal;
            lootFood += outcome.report.lootCaptured.food;

            for (const [uid, survivedQty] of Object.entries(outcome.survivingTroops)) {
              updatedGarrison[uid as UnitId] =
                (updatedGarrison[uid as UnitId] ?? 0) + (survivedQty ?? 0);
            }
          }

          return {
            ...prev,
            resources: {
              wood: Math.min(cap, settled.wood + lootWood),
              stone: Math.min(cap, settled.stone + lootStone),
              metal: Math.min(cap, settled.metal + lootMetal),
              food: Math.min(cap, settled.food + lootFood),
            },
            lastUpdatedAt: currentNow,
            buildings: updatedBuildings,
            constructionQueue: prev.constructionQueue.filter((t) => t.completesAt > currentNow),
            garrison: updatedGarrison,
            trainingQueue: (prev.trainingQueue ?? []).filter((t) => t.completesAt > currentNow),
            expeditions: (prev.expeditions ?? []).filter((e) => e.returnsAt > currentNow),
            battleReports: [...newReports, ...(prev.battleReports ?? [])].slice(0, 25),
          };
        });
      }
    };

    tick();
    const interval = setInterval(tick, 500);
    return () => clearInterval(interval);
  }, [village]);

  const foundVillage = useCallback((name: string, civilization: CivilizationId) => {
    setVillage(createInitialVillage(name, civilization));
  }, []);

  const startUpgrade = useCallback(
    (slotId: number, buildingType: BuildingType) => {
      if (!village) return { ok: false, error: 'Aldea no encontrada' };
      if (village.constructionQueue.length >= 2) {
        return { ok: false, error: 'Cola llena (máximo 2 construcciones simultáneas).' };
      }

      const targetBuilding = village.buildings.find((b) => b.slotId === slotId);
      if (!targetBuilding) return { ok: false, error: 'Solar inválido.' };

      if (village.constructionQueue.some((t) => t.slotId === slotId)) {
        return { ok: false, error: 'Este edificio ya está en mejora.' };
      }

      const currentNow = Date.now();
      const currentRes = calculateCurrentResources(village, currentNow);
      const targetLevel = targetBuilding.level + 1;
      const cost = getUpgradeCost(buildingType, targetLevel);

      if (!canAfford(currentRes, cost)) {
        return { ok: false, error: 'Recursos insuficientes.' };
      }

      const citadelLevel = village.buildings.find((b) => b.type === 'citadel')?.level ?? 1;
      const durationSec = getUpgradeDurationSeconds(
        buildingType,
        targetLevel,
        citadelLevel,
        village.civilization
      );

      const lastEnd =
        village.constructionQueue.length > 0
          ? Math.max(...village.constructionQueue.map((t) => t.completesAt))
          : currentNow;

      setVillage({
        ...village,
        resources: {
          wood: currentRes.wood - cost.wood,
          stone: currentRes.stone - cost.stone,
          metal: currentRes.metal - cost.metal,
          food: currentRes.food - cost.food,
        },
        lastUpdatedAt: currentNow,
        constructionQueue: [
          ...village.constructionQueue,
          {
            id: crypto.randomUUID(),
            slotId,
            buildingType,
            targetLevel,
            startedAt: lastEnd,
            completesAt: lastEnd + durationSec * 1000,
          },
        ],
      });

      return { ok: true };
    },
    [village]
  );

  const trainUnits = useCallback(
    (unitId: UnitId, quantity: number) => {
      if (!village) return { ok: false, error: 'Aldea no encontrada.' };
      if ((village.trainingQueue ?? []).length >= 3) {
        return { ok: false, error: 'Cola de cuartel llena (máximo 3 lotes).' };
      }

      const unit = UNITS_CONFIG[unitId];
      const currentNow = Date.now();
      const currentRes = calculateCurrentResources(village, currentNow);
      const totalCost: Resources = {
        wood: unit.cost.wood * quantity,
        stone: unit.cost.stone * quantity,
        metal: unit.cost.metal * quantity,
        food: unit.cost.food * quantity,
      };

      if (!canAfford(currentRes, totalCost)) {
        return { ok: false, error: 'Recursos insuficientes para reclutar este lote.' };
      }

      const lastEnd =
        (village.trainingQueue ?? []).length > 0
          ? Math.max(...village.trainingQueue.map((t) => t.completesAt))
          : currentNow;

      setVillage({
        ...village,
        resources: {
          wood: currentRes.wood - totalCost.wood,
          stone: currentRes.stone - totalCost.stone,
          metal: currentRes.metal - totalCost.metal,
          food: currentRes.food - totalCost.food,
        },
        lastUpdatedAt: currentNow,
        trainingQueue: [
          ...(village.trainingQueue ?? []),
          {
            id: crypto.randomUUID(),
            unitId,
            quantity,
            startedAt: lastEnd,
            completesAt: lastEnd + unit.trainTimeSeconds * quantity * 1000,
          },
        ],
      });

      return { ok: true };
    },
    [village]
  );

  const launchExpedition = useCallback(
    (tile: WorldTile, formation: FormationType, troops: Partial<Record<UnitId, number>>) => {
      if (!village) return { ok: false, error: 'Sin aldea activa.' };
      if (!tile.occupant || tile.occupant.type === 'player') {
        return { ok: false, error: 'No hay objetivo válido en esta casilla.' };
      }
      if ((village.expeditions ?? []).length >= 2) {
        return { ok: false, error: 'Máximo 2 expediciones simultáneas.' };
      }

      let totalUnits = 0;
      const updatedGarrison = { ...(village.garrison ?? {}) };
      const cleanTroops: Partial<Record<UnitId, number>> = {};

      for (const [uid, rawQty] of Object.entries(troops)) {
        const qty = Math.floor(rawQty ?? 0);
        if (qty <= 0) continue;
        const available = updatedGarrison[uid as UnitId] ?? 0;
        if (qty > available) {
          return { ok: false, error: 'No tienes suficientes tropas disponibles.' };
        }
        updatedGarrison[uid as UnitId] = available - qty;
        cleanTroops[uid as UnitId] = qty;
        totalUnits += qty;
      }

      if (totalUnits === 0) {
        return { ok: false, error: 'Debes enviar al menos 1 guerrero.' };
      }

      const dist = getDistance(village.coordinates, { x: tile.x, y: tile.y });
      const oneWaySec = getExpeditionOneWaySeconds(dist);
      const currentNow = Date.now();
      const favoredCiv = BIOME_META[tile.biome].favoredCiv;
      const bonus = favoredCiv === village.civilization ? 1.25 : 1.0;
      const base = tile.occupant.lootEstimate;

      setVillage({
        ...village,
        garrison: updatedGarrison,
        expeditions: [
          ...(village.expeditions ?? []),
          {
            id: crypto.randomUUID(),
            targetX: tile.x,
            targetY: tile.y,
            targetName: tile.occupant.name,
            targetBiome: tile.biome,
            targetPowerLevel: tile.occupant.powerLevel,
            missionType: tile.occupant.type === 'battle_ruins' ? 'scavenge' : 'raid',
            formation,
            troopsSent: cleanTroops,
            startedAt: currentNow,
            arrivesAt: currentNow + oneWaySec * 1000,
            returnsAt: currentNow + oneWaySec * 2000,
            potentialLoot: {
              wood: Math.round(base.wood * bonus),
              stone: Math.round(base.stone * bonus),
              metal: Math.round(base.metal * bonus),
              food: Math.round(base.food * bonus),
            },
          },
        ],
      });

      return { ok: true };
    },
    [village]
  );

  const markReportsRead = useCallback(() => {
    if (!village) return;
    setVillage({
      ...village,
      battleReports: (village.battleReports ?? []).map((r) => ({ ...r, unread: false })),
    });
  }, [village]);

  const updateNightShield = useCallback(
    (startHour: number) => {
      if (!village) return;
      setVillage({
        ...village,
        nightShieldHours: { ...village.nightShieldHours, startHour },
      });
    },
    [village]
  );

  const resetDemo = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setVillage(null);
  }, []);

  const rates = village
    ? calculateProductionRates(village)
    : { wood: 0, stone: 0, metal: 0, food: 0 };
  const maxStorage = village ? calculateMaxStorage(village) : 1200;

  return {
    userEmail,
    remoteVillages,
    refreshWorld,
    village,
    now,
    liveResources,
    rates,
    maxStorage,
    foundVillage,
    startUpgrade,
    trainUnits,
    launchExpedition,
    markReportsRead,
    updateNightShield,
    resetDemo,
    civilizations: CIVILIZATIONS,
  };
}
