-- Khalid Sanitary & Electrical Store: database + security setup
-- Run this complete script in Supabase Dashboard > SQL Editor > New query.
-- After creating the owner account, replace YOUR_ADMIN_EMAIL below and run the final INSERT.

create extension if not exists pgcrypto;

create table if not exists public.store_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_store_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.store_admins sa where sa.user_id = auth.uid()
  );
$$;

revoke all on function public.is_store_admin() from public;
grant execute on function public.is_store_admin() to anon, authenticated;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 140),
  category text not null check (length(trim(category)) between 1 and 80),
  description text not null default '',
  price numeric(12,2) null check (price is null or price >= 0),
  stock_status text not null default 'available' check (stock_status in ('available','low_stock','out_of_stock')),
  image_url text,
  image_path text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  store_name text not null default 'Khalid Sanitary & Electrical Store',
  phone text not null default '0302 8923749',
  whatsapp text not null default '923028923749',
  address text not null default 'Shabqaddar Road, Doaba, Sukar Mahalla Malkaheel, near Kaki Jan Ustad Jumat, Charsadda, Khyber Pakhtunkhwa, Pakistan.',
  hours text not null default 'Monday – Sunday, 8:00 AM – 9:00 PM',
  map_url text not null default 'https://www.google.com/maps/search/?api=1&query=Khalid%20Sanitary%20and%20Electrical%20Store%2C%20Shabqaddar%20Road%2C%20Doaba%2C%20Charsadda%2C%20Pakistan',
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (length(trim(customer_name)) between 1 and 100),
  phone text not null check (length(trim(phone)) between 3 and 40),
  message text not null check (length(trim(message)) between 3 and 3000),
  status text not null default 'new' check (status in ('new','read','answered','archived')),
  created_at timestamptz not null default now()
);

create index if not exists products_active_sort_idx on public.products (is_active, sort_order);
create index if not exists enquiries_created_idx on public.enquiries (created_at desc);
create index if not exists enquiries_status_idx on public.enquiries (status);

alter table public.store_admins enable row level security;
alter table public.products enable row level security;
alter table public.site_settings enable row level security;
alter table public.enquiries enable row level security;

-- Remove older versions of these policies so this script can be run again safely.
drop policy if exists "admin can read own admin record" on public.store_admins;
drop policy if exists "public can read active products" on public.products;
drop policy if exists "admins manage products" on public.products;
drop policy if exists "public can read store settings" on public.site_settings;
drop policy if exists "admins manage store settings" on public.site_settings;
drop policy if exists "visitors can submit enquiries" on public.enquiries;
drop policy if exists "admins manage enquiries" on public.enquiries;

create policy "admin can read own admin record"
on public.store_admins for select to authenticated
using (user_id = auth.uid());

create policy "public can read active products"
on public.products for select to anon, authenticated
using (is_active = true);

create policy "admins manage products"
on public.products for all to authenticated
using (public.is_store_admin())
with check (public.is_store_admin());

create policy "public can read store settings"
on public.site_settings for select to anon, authenticated
using (true);

create policy "admins manage store settings"
on public.site_settings for all to authenticated
using (public.is_store_admin())
with check (public.is_store_admin());

create policy "visitors can submit enquiries"
on public.enquiries for insert to anon, authenticated
with check (
  length(trim(customer_name)) between 1 and 100
  and length(trim(phone)) between 3 and 40
  and length(trim(message)) between 3 and 3000
  and status = 'new'
);

create policy "admins manage enquiries"
on public.enquiries for all to authenticated
using (public.is_store_admin())
with check (public.is_store_admin());

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;
grant insert on public.enquiries to anon, authenticated;
grant select, update, delete on public.enquiries to authenticated;
grant select on public.store_admins to authenticated;

-- Public product images: visitors can view; only approved admins can upload/change/delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "public can view product images" on storage.objects;
drop policy if exists "admins upload product images" on storage.objects;
drop policy if exists "admins update product images" on storage.objects;
drop policy if exists "admins delete product images" on storage.objects;

create policy "public can view product images"
on storage.objects for select to anon, authenticated
using (bucket_id = 'product-images');

create policy "admins upload product images"
on storage.objects for insert to authenticated
with check (bucket_id = 'product-images' and public.is_store_admin());

create policy "admins update product images"
on storage.objects for update to authenticated
using (bucket_id = 'product-images' and public.is_store_admin())
with check (bucket_id = 'product-images' and public.is_store_admin());

create policy "admins delete product images"
on storage.objects for delete to authenticated
using (bucket_id = 'product-images' and public.is_store_admin());

-- ADMIN ACTIVATION:
-- 1) Create/invite the owner account in Supabase Dashboard > Authentication > Users.
-- 2) Replace the email below with the exact account email and run this INSERT separately.
-- insert into public.store_admins (user_id)
-- select id from auth.users where lower(email) = lower('YOUR_ADMIN_EMAIL')
-- on conflict (user_id) do nothing;
