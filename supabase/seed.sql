-- checkin seed data (optional)
-- This file is intentionally minimal because core tables reference auth.users.
-- Recommended approach:
-- 1) Create users via Supabase Auth (email/password or magic link)
-- 2) Insert matching rows into public.users_profile with the same UUIDs
-- 3) Then seed properties/rate_plans/images as needed.

-- Example (replace UUIDs with real auth.users ids):
-- insert into public.users_profile (id, role, full_name, phone)
-- values ('00000000-0000-0000-0000-000000000001', 'host', 'Demo Host', null);

-- insert into public.properties (host_id, status, name, description, address, city, lat, lng, max_guests, check_in_time, check_out_time)
-- values ('00000000-0000-0000-0000-000000000001', 'approved', 'Chiang Mai Old Town Stay', 'Minimal, clean, reliable.', 'Old Town', 'Chiang Mai', 18.7883, 98.9853, 2, '14:00', '12:00');

-- insert into public.rate_plans (property_id, base_price, cleaning_fee, service_fee_percent, tax_percent)
-- select id, 1800, 200, 6, 7 from public.properties where name = 'Chiang Mai Old Town Stay';
