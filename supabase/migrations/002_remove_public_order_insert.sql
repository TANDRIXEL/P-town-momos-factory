-- The current customer checkout prepares a WhatsApp request and does not save
-- orders. Remove the old anonymous insert policy so the public anon key cannot
-- create arbitrary order rows. Add order creation later through a trusted API.
drop policy if exists "public place order" on public.orders;
