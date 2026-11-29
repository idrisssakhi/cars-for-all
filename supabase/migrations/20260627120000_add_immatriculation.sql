-- ════════════════════════════════════════════════════════════════════
-- 20260627120000_add_immatriculation — store the French licence plate
--   • immatriculation = plaque d'immatriculation (SIV), used by the admin
--     "Récupérer les infos" lookup to auto-fill the vehicle's specs.
-- ════════════════════════════════════════════════════════════════════

alter table public.cars
  add column if not exists immatriculation text;

comment on column public.cars.immatriculation is 'Plaque d''immatriculation française (SIV), ex. AA-123-AA';
