-- ════════════════════════════════════════════════════════════════════
-- 20260622120000_init — baseline schema for Cars For All by Picee
--   • cars table (+ enums, indexes, updated_at trigger)
--   • Row Level Security: public read, authenticated write
--   • Storage bucket "car-images" with matching policies
-- ════════════════════════════════════════════════════════════════════

-- Enums ----------------------------------------------------------------
do $$ begin
  create type fuel_type as enum ('essence', 'diesel', 'hybride', 'electrique', 'gpl');
exception when duplicate_object then null; end $$;

do $$ begin
  create type gearbox_type as enum ('manuelle', 'automatique');
exception when duplicate_object then null; end $$;

do $$ begin
  create type car_status as enum ('disponible', 'reserve', 'vendu');
exception when duplicate_object then null; end $$;

-- Cars table -----------------------------------------------------------
create table if not exists public.cars (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  slug          text not null unique,
  make          text not null,                 -- marque, ex: Renault
  model         text not null,                 -- modèle, ex: Clio V
  year          int  not null,
  first_registration date,                     -- 1ère mise en circulation (clé pour l'export DZ)
  price_eur     numeric(12,2) not null,        -- prix en euros
  mileage_km    int  not null default 0,       -- kilométrage
  fuel          fuel_type   not null default 'essence',
  gearbox       gearbox_type not null default 'manuelle',
  power_hp      int,                            -- puissance (ch)
  doors         int,
  seats         int,
  color         text,
  location      text default 'France',         -- lieu du véhicule

  -- Bilingual free text (FR + AR)
  title_fr      text,
  title_ar      text,
  description_fr text,
  description_ar text,

  -- Storage object paths in the "car-images" bucket (public URLs derived client-side)
  images        text[] not null default '{}',

  featured      boolean not null default false,
  export_dz     boolean not null default true, -- éligible exportation Algérie
  status        car_status not null default 'disponible'
);

create index if not exists cars_status_idx   on public.cars (status);
create index if not exists cars_featured_idx on public.cars (featured);
create index if not exists cars_make_idx     on public.cars (make);
create index if not exists cars_created_idx  on public.cars (created_at desc);

-- keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists cars_set_updated_at on public.cars;
create trigger cars_set_updated_at
  before update on public.cars
  for each row execute function public.set_updated_at();

-- Row Level Security ---------------------------------------------------
--   • Public (anon) can READ cars.
--   • Only authenticated users (the admin) can INSERT/UPDATE/DELETE.
alter table public.cars enable row level security;

drop policy if exists "cars_public_read"   on public.cars;
drop policy if exists "cars_auth_insert"   on public.cars;
drop policy if exists "cars_auth_update"   on public.cars;
drop policy if exists "cars_auth_delete"   on public.cars;

create policy "cars_public_read"
  on public.cars for select
  using (true);

create policy "cars_auth_insert"
  on public.cars for insert
  to authenticated
  with check (true);

create policy "cars_auth_update"
  on public.cars for update
  to authenticated
  using (true) with check (true);

create policy "cars_auth_delete"
  on public.cars for delete
  to authenticated
  using (true);

-- Storage bucket for car photos ----------------------------------------
insert into storage.buckets (id, name, public)
values ('car-images', 'car-images', true)
on conflict (id) do nothing;

drop policy if exists "car_images_public_read" on storage.objects;
drop policy if exists "car_images_auth_write"  on storage.objects;
drop policy if exists "car_images_auth_delete" on storage.objects;

create policy "car_images_public_read"
  on storage.objects for select
  using (bucket_id = 'car-images');

create policy "car_images_auth_write"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'car-images');

create policy "car_images_auth_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'car-images');
