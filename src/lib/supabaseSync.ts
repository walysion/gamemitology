import { isSupabaseConfigured, supabase } from './supabase';
import type { CivilizationId, Village } from '../types/game';

export interface RemotePlayerVillage {
  id: string;
  owner_id: string;
  name: string;
  civilization: CivilizationId;
  coord_x: number;
  coord_y: number;
  owner_username?: string;
}

export async function fetchUserVillage(userId: string): Promise<Partial<Village> | null> {
  if (!isSupabaseConfigured || !supabase) return null;

  const { data, error } = await supabase
    .from('villages')
    .select('*')
    .eq('owner_id', userId)
    .maybeSingle();

  if (error || !data) return null;

  return {
    id: data.id,
    name: data.name,
    civilization: data.civilization as CivilizationId,
    coordinates: { x: data.coord_x, y: data.coord_y },
    resources: {
      wood: Number(data.wood),
      stone: Number(data.stone),
      metal: Number(data.metal),
      food: Number(data.food),
    },
    maxStorage: data.max_storage,
    buildings: Array.isArray(data.buildings) ? data.buildings : undefined,
    garrison: data.garrison ?? {},
    nightShieldHours: {
      startHour: data.night_shield_start ?? 1,
      duration: data.night_shield_duration ?? 7,
    },
    lastUpdatedAt: new Date(data.last_updated_at).getTime(),
  };
}

export async function upsertUserVillage(userId: string, village: Village): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;

  await supabase.from('villages').upsert(
    {
      id: village.id,
      owner_id: userId,
      name: village.name,
      civilization: village.civilization,
      coord_x: village.coordinates.x,
      coord_y: village.coordinates.y,
      wood: Math.floor(village.resources.wood),
      stone: Math.floor(village.resources.stone),
      metal: Math.floor(village.resources.metal),
      food: Math.floor(village.resources.food),
      max_storage: village.maxStorage,
      buildings: village.buildings,
      garrison: village.garrison,
      night_shield_start: village.nightShieldHours.startHour,
      night_shield_duration: village.nightShieldHours.duration,
      last_updated_at: new Date(village.lastUpdatedAt).toISOString(),
    },
    { onConflict: 'owner_id' }
  );
}

export async function fetchAllWorldVillages(): Promise<RemotePlayerVillage[]> {
  if (!isSupabaseConfigured || !supabase) return [];

  const { data, error } = await supabase
    .from('villages')
    .select('id, owner_id, name, civilization, coord_x, coord_y, profiles(username)')
    .limit(200);

  if (error || !data) return [];

  return data.map((row: Record<string, unknown>) => {
    const profileObj = row.profiles as { username?: string } | null;
    return {
      id: String(row.id),
      owner_id: String(row.owner_id),
      name: String(row.name),
      civilization: row.civilization as CivilizationId,
      coord_x: Number(row.coord_x),
      coord_y: Number(row.coord_y),
      owner_username: profileObj?.username ?? 'Comandante',
    };
  });
}
