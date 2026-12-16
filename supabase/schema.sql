-- ============================================================================
-- CHOQUE DE PANTEONES - Esquema PostgreSQL + RLS para Supabase
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Perfiles de jugadores y alianzas
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  alliance_tag text,
  legacy_points integer not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Aldeas persistentes (con cálculo diferido last_updated_at)
create table if not exists public.villages (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  civilization text not null check (civilization in ('greece', 'egypt', 'wallmapu', 'rapanui')),
  coord_x integer not null,
  coord_y integer not null,
  wood numeric(12,2) not null default 750,
  stone numeric(12,2) not null default 750,
  metal numeric(12,2) not null default 650,
  food numeric(12,2) not null default 800,
  max_storage integer not null default 1200,
  buildings jsonb not null default '[]'::jsonb,
  garrison jsonb not null default '{}'::jsonb,
  night_shield_start smallint not null default 1 check (night_shield_start between 0 and 23),
  night_shield_duration smallint not null default 7,
  last_updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (coord_x, coord_y)
);

-- 3. Movimientos de tropas en tiempo real (PvP y PvE)
create table if not exists public.expeditions (
  id uuid primary key default gen_random_uuid(),
  origin_village_id uuid not null references public.villages(id) on delete cascade,
  target_x integer not null,
  target_y integer not null,
  formation text not null check (formation in ('shield_wall', 'wedge', 'flank')),
  troops jsonb not null,
  started_at timestamptz not null default now(),
  arrives_at timestamptz not null,
  returns_at timestamptz not null,
  resolved boolean not null default false
);

-- 4. Reportes de batalla
create table if not exists public.battle_reports (
  id uuid primary key default gen_random_uuid(),
  village_id uuid not null references public.villages(id) on delete cascade,
  summary jsonb not null,
  unread boolean not null default true,
  created_at timestamptz not null default now()
);

-- Habilitar Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.villages enable row level security;
alter table public.expeditions enable row level security;
alter table public.battle_reports enable row level security;

create policy "Perfiles visibles para todos" on public.profiles for select using (true);
create policy "Usuario edita su perfil" on public.profiles for update using (auth.uid() = id);

create policy "Mapa mundial visible para todos" on public.villages for select using (true);
create policy "Jugador gestiona su aldea" on public.villages for all using (auth.uid() = owner_id);

create policy "Jugador ve sus expediciones" on public.expeditions for select
  using (exists (select 1 from public.villages v where v.id = origin_village_id and v.owner_id = auth.uid()));

create policy "Jugador ve sus reportes" on public.battle_reports for select
  using (exists (select 1 from public.villages v where v.id = village_id and v.owner_id = auth.uid()));
