-- checkin: initial schema
-- Notes:
-- - Amounts are stored as integer THB (no decimals)
-- - Date ranges use [check_in, check_out) semantics (end date is checkout day, not stayed night)

begin;

-- Required extensions
create extension if not exists pgcrypto;
create extension if not exists btree_gist;

-- Role helpers (RLS-friendly)
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select up.role
  from public.users_profile up
  where up.id = auth.uid();
$$;

create or replace function public.current_user_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((public.current_user_role() = 'admin'), false);
$$;

create or replace function public.current_user_is_host()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((public.current_user_role() = 'host'), false);
$$;

create or replace function public.current_user_is_guest()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((public.current_user_role() = 'guest'), false);
$$;

-- Profile table
create table if not exists public.users_profile (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('guest','host','admin')),
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

-- Prevent non-admin role changes
create or replace function public.guard_users_profile_role_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (new.role is distinct from old.role) then
    if not public.current_user_is_admin() then
      raise exception 'role change not allowed';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_users_profile_role_update on public.users_profile;
create trigger trg_guard_users_profile_role_update
before update on public.users_profile
for each row execute function public.guard_users_profile_role_update();

-- Properties
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.users_profile(id) on delete restrict,
  status text not null check (status in ('draft','pending','approved','rejected')) default 'pending',
  name text not null,
  description text,
  address text,
  city text not null,
  lat numeric,
  lng numeric,
  max_guests int not null,
  check_in_time text,
  check_out_time text,
  created_at timestamptz not null default now()
);
create index if not exists idx_properties_city_status on public.properties(city, status);
create index if not exists idx_properties_host on public.properties(host_id);

create table if not exists public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  url text not null,
  sort_order int not null default 0
);
create index if not exists idx_property_images_property on public.property_images(property_id, sort_order);

create table if not exists public.rate_plans (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  currency text not null default 'THB',
  base_price int not null,
  cleaning_fee int not null default 0,
  service_fee_percent numeric not null default 0,
  tax_percent numeric not null default 0
);
create unique index if not exists uq_rate_plans_property on public.rate_plans(property_id);

create table if not exists public.availability_blocks (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  reason text
);
create index if not exists idx_availability_blocks_property on public.availability_blocks(property_id);

-- Prevent overlapping blocks per property using [start_date, end_date)
alter table public.availability_blocks
  drop constraint if exists availability_blocks_no_overlap;
alter table public.availability_blocks
  add constraint availability_blocks_no_overlap
  exclude using gist (
    property_id with =,
    daterange(start_date, end_date, '[)') with &&
  );

-- Bookings
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete restrict,
  guest_id uuid not null references public.users_profile(id) on delete restrict,
  check_in date not null,
  check_out date not null,
  guests int not null,
  status text not null check (status in ('PENDING_PAYMENT','CONFIRMED','CANCELLED','REFUNDED','EXPIRED','COMPLETED')) default 'PENDING_PAYMENT',
  currency text not null default 'THB',
  subtotal int not null,
  total int not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_bookings_guest on public.bookings(guest_id, created_at desc);
create index if not exists idx_bookings_property on public.bookings(property_id, created_at desc);

-- Prevent double-booking for pending/confirmed using [check_in, check_out)
alter table public.bookings
  drop constraint if exists bookings_no_overlap_active;
alter table public.bookings
  add constraint bookings_no_overlap_active
  exclude using gist (
    property_id with =,
    daterange(check_in, check_out, '[)') with &&
  ) where (status in ('PENDING_PAYMENT','CONFIRMED'));

create table if not exists public.booking_line_items (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  type text not null check (type in ('nightly','cleaning_fee','service_fee','tax','discount')),
  label text not null,
  amount int not null
);
create index if not exists idx_booking_line_items_booking on public.booking_line_items(booking_id);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete restrict,
  provider text not null default 'stripe',
  amount int not null,
  currency text not null default 'THB',
  status text not null check (status in ('requires_payment','paid','failed','refunded')),
  stripe_session_id text,
  stripe_payment_intent_id text,
  created_at timestamptz not null default now()
);
create unique index if not exists uq_payments_stripe_session on public.payments(stripe_session_id);
create unique index if not exists uq_payments_stripe_pi on public.payments(stripe_payment_intent_id);
create index if not exists idx_payments_booking on public.payments(booking_id);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  guest_id uuid not null references public.users_profile(id) on delete cascade,
  rating int not null,
  comment text,
  created_at timestamptz not null default now()
);
create index if not exists idx_reviews_property on public.reviews(property_id, created_at desc);

create table if not exists public.postcards (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid not null references public.users_profile(id) on delete cascade,
  property_id uuid references public.properties(id) on delete set null,
  city text,
  title text,
  date date,
  share_slug text unique,
  created_at timestamptz not null default now()
);
create index if not exists idx_postcards_guest on public.postcards(guest_id, created_at desc);

create table if not exists public.disputes (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  user_id uuid not null references public.users_profile(id) on delete cascade,
  status text not null check (status in ('open','in_review','resolved')) default 'open',
  reason text,
  created_at timestamptz not null default now()
);
create index if not exists idx_disputes_status on public.disputes(status, created_at desc);

-- Booking RPC (atomic, locked)
create or replace function public.create_booking(
  p_property_id uuid,
  p_check_in date,
  p_check_out date,
  p_guests int
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_booking_id uuid;
  v_base_price int;
  v_cleaning_fee int;
  v_service_fee_percent numeric;
  v_tax_percent numeric;
  v_currency text;
  v_nights int;
  v_subtotal int;
  v_service_fee int;
  v_tax int;
  v_total int;
  v_host_id uuid;
  v_status text;
begin
  if auth.uid() is null then
    raise exception 'unauthorized';
  end if;

  if p_check_in is null or p_check_out is null then
    raise exception 'invalid_dates';
  end if;

  v_nights := (p_check_out - p_check_in);
  if v_nights <= 0 then
    raise exception 'invalid_nights';
  end if;

  if p_guests is null or p_guests <= 0 then
    raise exception 'invalid_guests';
  end if;

  -- Lock per property in this transaction
  perform pg_advisory_xact_lock(hashtext(p_property_id::text));

  select host_id, status
    into v_host_id, v_status
  from public.properties
  where id = p_property_id;

  if not found then
    raise exception 'property_not_found';
  end if;

  if v_status <> 'approved' then
    raise exception 'property_not_approved';
  end if;

  -- Basic guest limit check
  if p_guests > (select max_guests from public.properties where id = p_property_id) then
    raise exception 'too_many_guests';
  end if;

  -- Availability blocks overlap check
  if exists (
    select 1
    from public.availability_blocks b
    where b.property_id = p_property_id
      and daterange(b.start_date, b.end_date, '[)') && daterange(p_check_in, p_check_out, '[)')
  ) then
    raise exception 'blocked_dates';
  end if;

  -- Existing active bookings overlap check (defense in depth; also covered by exclusion constraint)
  if exists (
    select 1
    from public.bookings bk
    where bk.property_id = p_property_id
      and bk.status in ('PENDING_PAYMENT','CONFIRMED')
      and daterange(bk.check_in, bk.check_out, '[)') && daterange(p_check_in, p_check_out, '[)')
  ) then
    raise exception 'dates_unavailable';
  end if;

  select currency, base_price, cleaning_fee, service_fee_percent, tax_percent
    into v_currency, v_base_price, v_cleaning_fee, v_service_fee_percent, v_tax_percent
  from public.rate_plans
  where property_id = p_property_id;

  if not found then
    raise exception 'rate_plan_missing';
  end if;

  v_subtotal := v_base_price * v_nights;
  v_service_fee := round((v_subtotal * v_service_fee_percent) / 100.0);
  v_tax := round(((v_subtotal + v_cleaning_fee + v_service_fee) * v_tax_percent) / 100.0);
  v_total := v_subtotal + v_cleaning_fee + v_service_fee + v_tax;

  insert into public.bookings (
    property_id, guest_id, check_in, check_out, guests,
    status, currency, subtotal, total
  ) values (
    p_property_id, auth.uid(), p_check_in, p_check_out, p_guests,
    'PENDING_PAYMENT', v_currency, v_subtotal, v_total
  ) returning id into v_booking_id;

  insert into public.booking_line_items (booking_id, type, label, amount)
  values
    (v_booking_id, 'nightly', format('Nightly (%s nights)', v_nights), v_subtotal),
    (v_booking_id, 'cleaning_fee', 'Cleaning fee', v_cleaning_fee),
    (v_booking_id, 'service_fee', 'Service fee', v_service_fee),
    (v_booking_id, 'tax', 'Tax', v_tax);

  insert into public.payments (
    booking_id, provider, amount, currency, status
  ) values (
    v_booking_id, 'stripe', v_total, v_currency, 'requires_payment'
  );

  return v_booking_id;
end;
$$;

commit;
