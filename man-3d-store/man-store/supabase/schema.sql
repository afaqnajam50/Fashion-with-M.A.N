-- M.A.N 3D SHOPPING STORE schema. Run in Supabase > SQL Editor.
create table profiles(id uuid primary key references auth.users on delete cascade, full_name text, phone text, address text, is_admin boolean not null default false);
create table categories(id serial primary key, name text unique not null);
create table products(id uuid primary key default gen_random_uuid(), name text not null, description text, price numeric not null check(price>=0),
 discount_price numeric check(discount_price>=0), images text[] default '{}', model_url text, category text, brand text, stock int not null default 0,
 rating numeric default 0, featured boolean default false, created_at timestamptz default now());
create table orders(id uuid primary key default gen_random_uuid(), order_no text unique not null default 'MAN-'||upper(substr(md5(random()::text),1,8)),
 user_id uuid not null references auth.users, name text not null, phone text not null, email text, city text not null, district text not null, address text not null, notes text,
 subtotal numeric not null, delivery numeric not null, total numeric not null,
 status text not null default 'pending' check(status in('pending','confirmed','processing','shipped','delivered','cancelled')), created_at timestamptz default now());
create table order_items(id uuid primary key default gen_random_uuid(), order_id uuid not null references orders on delete cascade, product_id uuid references products on delete set null, name text not null, price numeric not null, qty int not null check(qty>0));
create table reviews(id uuid primary key default gen_random_uuid(), product_id uuid references products on delete cascade, user_id uuid references auth.users, rating int check(rating between 1 and 5), comment text, created_at timestamptz default now());
create table wishlist(user_id uuid references auth.users on delete cascade, product_id uuid references products on delete cascade, primary key(user_id,product_id));
create index on products(category); create index on products(featured); create index on orders(user_id); create index on orders(status); create index on order_items(order_id); create index on reviews(product_id);

create function is_admin() returns boolean language sql security definer stable set search_path=public as $$ select coalesce((select is_admin from profiles where id=auth.uid()),false) $$;
create function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into profiles(id,full_name) values(new.id,new.raw_user_meta_data->>'full_name'); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function handle_new_user();

alter table profiles enable row level security; alter table categories enable row level security; alter table products enable row level security; alter table orders enable row level security;
alter table order_items enable row level security; alter table reviews enable row level security; alter table wishlist enable row level security;
-- users may edit ONLY these profile columns (never is_admin)
revoke update on profiles from authenticated; grant update(full_name,phone,address) on profiles to authenticated;
create policy "own profile read" on profiles for select using(id=auth.uid() or is_admin());
create policy "own profile update" on profiles for update using(id=auth.uid());
create policy "public read categories" on categories for select using(true);
create policy "admin write categories" on categories for all using(is_admin()) with check(is_admin());
create policy "public read products" on products for select using(true);
create policy "admin write products" on products for all using(is_admin()) with check(is_admin());
create policy "own orders read" on orders for select using(user_id=auth.uid() or is_admin());
create policy "own orders insert" on orders for insert with check(user_id=auth.uid() and status='pending');
create policy "admin orders update" on orders for update using(is_admin());
create policy "items read" on order_items for select using(exists(select 1 from orders o where o.id=order_id and (o.user_id=auth.uid() or is_admin())));
create policy "items insert" on order_items for insert with check(exists(select 1 from orders o where o.id=order_id and o.user_id=auth.uid()));
create policy "reviews read" on reviews for select using(true);
create policy "reviews insert" on reviews for insert with check(user_id=auth.uid());
create policy "wishlist own" on wishlist for all using(user_id=auth.uid()) with check(user_id=auth.uid());

-- Storage: public bucket for product images + GLB models; only admins can write
insert into storage.buckets(id,name,public) values('product-media','product-media',true) on conflict do nothing;
create policy "media public read" on storage.objects for select using(bucket_id='product-media');
create policy "media admin write" on storage.objects for all using(bucket_id='product-media' and is_admin()) with check(bucket_id='product-media' and is_admin());
-- Make yourself admin AFTER registering on the site (replace email):
-- update profiles set is_admin=true where id=(select id from auth.users where email='you@example.com');
