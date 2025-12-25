-- checkin: Row Level Security policies
-- Apply after migrations.

begin;

-- Enable RLS
alter table public.users_profile enable row level security;
alter table public.properties enable row level security;
alter table public.property_images enable row level security;
alter table public.rate_plans enable row level security;
alter table public.availability_blocks enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_line_items enable row level security;
alter table public.payments enable row level security;
alter table public.reviews enable row level security;
alter table public.postcards enable row level security;
alter table public.disputes enable row level security;

-- USERS_PROFILE
-- Read: user reads own profile; admin reads all
drop policy if exists users_profile_select_own on public.users_profile;
create policy users_profile_select_own
on public.users_profile
for select
to authenticated
using (id = auth.uid() or public.current_user_is_admin());

-- Insert: create own profile (role defaults should be set by app; prevent admin escalation)
drop policy if exists users_profile_insert_own on public.users_profile;
create policy users_profile_insert_own
on public.users_profile
for insert
to authenticated
with check (
  id = auth.uid()
  and role in ('guest','host')
);

-- Update: update own profile fields; admins can update any
drop policy if exists users_profile_update_own on public.users_profile;
create policy users_profile_update_own
on public.users_profile
for update
to authenticated
using (id = auth.uid() or public.current_user_is_admin())
with check (id = auth.uid() or public.current_user_is_admin());

-- PROPERTIES
-- Public read approved listings (anon + authenticated)
drop policy if exists properties_select_approved on public.properties;
create policy properties_select_approved
on public.properties
for select
to anon, authenticated
using (status = 'approved');

-- Host can read own properties (any status); admin can read all
drop policy if exists properties_select_host_own on public.properties;
create policy properties_select_host_own
on public.properties
for select
to authenticated
using ((host_id = auth.uid() and public.current_user_is_host()) or public.current_user_is_admin());

-- Host can insert own property; admin can insert
drop policy if exists properties_insert_host on public.properties;
create policy properties_insert_host
on public.properties
for insert
to authenticated
with check ((host_id = auth.uid() and public.current_user_is_host()) or public.current_user_is_admin());

-- Host can update/delete own; admin can update/delete all
drop policy if exists properties_update_host on public.properties;
create policy properties_update_host
on public.properties
for update
to authenticated
using ((host_id = auth.uid() and public.current_user_is_host()) or public.current_user_is_admin())
with check ((host_id = auth.uid() and public.current_user_is_host()) or public.current_user_is_admin());

drop policy if exists properties_delete_host on public.properties;
create policy properties_delete_host
on public.properties
for delete
to authenticated
using ((host_id = auth.uid() and public.current_user_is_host()) or public.current_user_is_admin());

-- PROPERTY_IMAGES
-- Public read images for approved properties
drop policy if exists property_images_select_approved on public.property_images;
create policy property_images_select_approved
on public.property_images
for select
to anon, authenticated
using (
  exists (
    select 1 from public.properties p
    where p.id = property_images.property_id
      and p.status = 'approved'
  )
);

-- Host/admin read for own properties
drop policy if exists property_images_select_host on public.property_images;
create policy property_images_select_host
on public.property_images
for select
to authenticated
using (
  public.current_user_is_admin()
  or exists (
    select 1 from public.properties p
    where p.id = property_images.property_id
      and p.host_id = auth.uid()
      and public.current_user_is_host()
  )
);

-- Host/admin write for own properties
drop policy if exists property_images_insert_host on public.property_images;
create policy property_images_insert_host
on public.property_images
for insert
to authenticated
with check (
  public.current_user_is_admin()
  or exists (
    select 1 from public.properties p
    where p.id = property_images.property_id
      and p.host_id = auth.uid()
      and public.current_user_is_host()
  )
);

drop policy if exists property_images_update_host on public.property_images;
create policy property_images_update_host
on public.property_images
for update
to authenticated
using (
  public.current_user_is_admin()
  or exists (
    select 1 from public.properties p
    where p.id = property_images.property_id
      and p.host_id = auth.uid()
      and public.current_user_is_host()
  )
)
with check (
  public.current_user_is_admin()
  or exists (
    select 1 from public.properties p
    where p.id = property_images.property_id
      and p.host_id = auth.uid()
      and public.current_user_is_host()
  )
);

drop policy if exists property_images_delete_host on public.property_images;
create policy property_images_delete_host
on public.property_images
for delete
to authenticated
using (
  public.current_user_is_admin()
  or exists (
    select 1 from public.properties p
    where p.id = property_images.property_id
      and p.host_id = auth.uid()
      and public.current_user_is_host()
  )
);

-- RATE_PLANS
-- Public read rate plan for approved properties (for search pricing)
drop policy if exists rate_plans_select_approved on public.rate_plans;
create policy rate_plans_select_approved
on public.rate_plans
for select
to anon, authenticated
using (
  exists (
    select 1 from public.properties p
    where p.id = rate_plans.property_id
      and p.status = 'approved'
  )
);

-- Host/admin read/write own
drop policy if exists rate_plans_select_host on public.rate_plans;
create policy rate_plans_select_host
on public.rate_plans
for select
to authenticated
using (
  public.current_user_is_admin()
  or exists (
    select 1 from public.properties p
    where p.id = rate_plans.property_id
      and p.host_id = auth.uid()
      and public.current_user_is_host()
  )
);

drop policy if exists rate_plans_write_host on public.rate_plans;
create policy rate_plans_write_host
on public.rate_plans
for all
to authenticated
using (
  public.current_user_is_admin()
  or exists (
    select 1 from public.properties p
    where p.id = rate_plans.property_id
      and p.host_id = auth.uid()
      and public.current_user_is_host()
  )
)
with check (
  public.current_user_is_admin()
  or exists (
    select 1 from public.properties p
    where p.id = rate_plans.property_id
      and p.host_id = auth.uid()
      and public.current_user_is_host()
  )
);

-- AVAILABILITY_BLOCKS
-- Host/admin manage blocks
drop policy if exists availability_blocks_host_all on public.availability_blocks;
create policy availability_blocks_host_all
on public.availability_blocks
for all
to authenticated
using (
  public.current_user_is_admin()
  or exists (
    select 1 from public.properties p
    where p.id = availability_blocks.property_id
      and p.host_id = auth.uid()
      and public.current_user_is_host()
  )
)
with check (
  public.current_user_is_admin()
  or exists (
    select 1 from public.properties p
    where p.id = availability_blocks.property_id
      and p.host_id = auth.uid()
      and public.current_user_is_host()
  )
);

-- BOOKINGS
-- Guest can read own; host can read bookings for own properties; admin all
drop policy if exists bookings_select_guest on public.bookings;
create policy bookings_select_guest
on public.bookings
for select
to authenticated
using (guest_id = auth.uid() or public.current_user_is_admin());

drop policy if exists bookings_select_host on public.bookings;
create policy bookings_select_host
on public.bookings
for select
to authenticated
using (
  public.current_user_is_admin()
  or exists (
    select 1 from public.properties p
    where p.id = bookings.property_id
      and p.host_id = auth.uid()
      and public.current_user_is_host()
  )
);

-- Deny direct inserts/updates/deletes from clients; use RPC + server-side flows
-- (no policies for insert/update/delete means denied under RLS)

-- BOOKING_LINE_ITEMS
drop policy if exists booking_line_items_select_visible on public.booking_line_items;
create policy booking_line_items_select_visible
on public.booking_line_items
for select
to authenticated
using (
  public.current_user_is_admin()
  or exists (
    select 1 from public.bookings b
    where b.id = booking_line_items.booking_id
      and (
        b.guest_id = auth.uid()
        or exists (
          select 1 from public.properties p
          where p.id = b.property_id
            and p.host_id = auth.uid()
            and public.current_user_is_host()
        )
      )
  )
);

-- PAYMENTS
drop policy if exists payments_select_visible on public.payments;
create policy payments_select_visible
on public.payments
for select
to authenticated
using (
  public.current_user_is_admin()
  or exists (
    select 1 from public.bookings b
    where b.id = payments.booking_id
      and (
        b.guest_id = auth.uid()
        or exists (
          select 1 from public.properties p
          where p.id = b.property_id
            and p.host_id = auth.uid()
            and public.current_user_is_host()
        )
      )
  )
);

-- REVIEWS (optional)
-- Guest can read reviews for approved properties; admin read all
drop policy if exists reviews_select_approved on public.reviews;
create policy reviews_select_approved
on public.reviews
for select
to anon, authenticated
using (
  exists (
    select 1 from public.properties p
    where p.id = reviews.property_id
      and p.status = 'approved'
  )
  or public.current_user_is_admin()
);

-- POSTCARDS
-- Owner read/write; public read by share_slug (for /p/[slug])
drop policy if exists postcards_select_owner on public.postcards;
create policy postcards_select_owner
on public.postcards
for select
to authenticated
using (guest_id = auth.uid() or public.current_user_is_admin());

drop policy if exists postcards_select_shared on public.postcards;
create policy postcards_select_shared
on public.postcards
for select
to anon, authenticated
using (share_slug is not null);

drop policy if exists postcards_write_owner on public.postcards;
create policy postcards_write_owner
on public.postcards
for all
to authenticated
using (guest_id = auth.uid() or public.current_user_is_admin())
with check (guest_id = auth.uid() or public.current_user_is_admin());

-- DISPUTES
-- User can create/read own; admin can read/write all
drop policy if exists disputes_select_owner on public.disputes;
create policy disputes_select_owner
on public.disputes
for select
to authenticated
using (user_id = auth.uid() or public.current_user_is_admin());

drop policy if exists disputes_insert_owner on public.disputes;
create policy disputes_insert_owner
on public.disputes
for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists disputes_update_admin on public.disputes;
create policy disputes_update_admin
on public.disputes
for update
to authenticated
using (public.current_user_is_admin())
with check (public.current_user_is_admin());

commit;
