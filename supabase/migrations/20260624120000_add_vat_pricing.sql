-- ════════════════════════════════════════════════════════════════════
-- 20260624120000_add_vat_pricing — VAT regime + dual pricing (HT / TTC)
--   • price_eur stays the TTC price (what the buyer pays).
--   • price_ht = price excluding VAT, shown when VAT is recoverable.
--   • vat_recoverable = "TVA récupérable" (true) vs "non récupérable" (false).
-- ════════════════════════════════════════════════════════════════════

alter table public.cars
  add column if not exists vat_recoverable boolean not null default false,
  add column if not exists price_ht numeric(12,2);

comment on column public.cars.price_eur is 'Prix TTC (toutes taxes comprises), en euros';
comment on column public.cars.price_ht is 'Prix HT (hors taxes), en euros — pertinent si vat_recoverable';
comment on column public.cars.vat_recoverable is 'TVA récupérable (true) ou non récupérable (false)';
