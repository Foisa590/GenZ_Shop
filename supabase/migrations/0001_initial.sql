-- =====================================================================
-- GenZ_Shop Initial Schema
-- Run in Supabase SQL Editor (https://supabase.com -> Project -> SQL)
-- =====================================================================

-- 1. PROFILES (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz not null default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.phone,
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. CATEGORIES
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  image_url text,
  created_at timestamptz not null default now()
);

-- 3. PRODUCTS
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  price numeric(12,2) not null check (price >= 0),
  discount_price numeric(12,2) check (discount_price >= 0),
  stock integer not null default 0 check (stock >= 0),
  image_url text,
  gallery jsonb default '[]'::jsonb,
  category_id uuid references public.categories(id) on delete set null,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products(category_id);
create index if not exists products_featured_idx on public.products(is_featured) where is_featured = true;

-- 4. CART
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  unique(user_id, product_id)
);

-- 5. ORDERS
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending','confirmed','shipped','delivered','cancelled')),
  total numeric(12,2) not null check (total >= 0),
  shipping_name text not null,
  shipping_phone text not null,
  shipping_address text not null,
  shipping_city text not null,
  payment_method text not null default 'cod' check (payment_method in ('cod','bkash','nagad','card')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists orders_user_idx on public.orders(user_id);
create index if not exists orders_status_idx on public.orders(status);

-- 6. ORDER ITEMS
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  product_name text not null,
  unit_price numeric(12,2) not null,
  quantity integer not null check (quantity > 0)
);

create index if not exists order_items_order_idx on public.order_items(order_id);

-- =====================================================================
-- RLS POLICIES
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Helper: is_admin()
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- profiles: each user reads/updates own; admin reads all
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- categories: public read, admin write
drop policy if exists "categories_read_all" on public.categories;
create policy "categories_read_all" on public.categories for select using (true);

drop policy if exists "categories_admin_write" on public.categories;
create policy "categories_admin_write" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

-- products: public read active, admin write
drop policy if exists "products_read_active" on public.products;
create policy "products_read_active" on public.products
  for select using (is_active = true or public.is_admin());

drop policy if exists "products_admin_write" on public.products;
create policy "products_admin_write" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

-- cart: own only
drop policy if exists "cart_own" on public.cart_items;
create policy "cart_own" on public.cart_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- orders: customer reads own, admin reads all; insert own; admin updates
drop policy if exists "orders_read_own_or_admin" on public.orders;
create policy "orders_read_own_or_admin" on public.orders
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "orders_insert_own" on public.orders;
create policy "orders_insert_own" on public.orders
  for insert with check (auth.uid() = user_id);

drop policy if exists "orders_admin_update" on public.orders;
create policy "orders_admin_update" on public.orders
  for update using (public.is_admin()) with check (public.is_admin());

-- order_items: read if can read parent order; insert if owns parent
drop policy if exists "order_items_read" on public.order_items;
create policy "order_items_read" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "order_items_insert" on public.order_items;
create policy "order_items_insert" on public.order_items
  for insert with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  );

-- =====================================================================
-- SEED DATA
-- =====================================================================
insert into public.categories (name, slug, image_url) values
  ('Electronics', 'electronics', 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400'),
  ('Fashion', 'fashion', 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400'),
  ('Home & Living', 'home-living', 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=400'),
  ('Beauty', 'beauty', 'https://images.unsplash.com/photo-1522335789203-aaa01a98a37c?w=400'),
  ('Books', 'books', 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400')
on conflict (slug) do nothing;

insert into public.products (name, slug, description, price, discount_price, stock, image_url, is_featured, category_id)
select
  p.name, p.slug, p.description, p.price, p.discount_price, p.stock, p.image_url, p.is_featured,
  (select id from public.categories where slug = p.cat)
from (values
  ('Wireless Headphones', 'wireless-headphones', 'High quality bluetooth headphones with noise cancellation.', 4500, 3499, 25, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600', true, 'electronics'),
  ('Smart Watch Pro', 'smart-watch-pro', 'Fitness tracker, heart rate, GPS, 7-day battery.', 6500, 4999, 40, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600', true, 'electronics'),
  ('Cotton Panjabi', 'cotton-panjabi', 'Premium soft cotton panjabi for Eid and parties.', 1800, 1499, 60, 'https://images.unsplash.com/photo-1622445275576-721325763afe?w=600', true, 'fashion'),
  ('Sneakers Classic', 'sneakers-classic', 'Comfortable walking sneakers, all sizes.', 2800, 2299, 35, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600', true, 'fashion'),
  ('Coffee Maker', 'coffee-maker', '12-cup programmable coffee maker.', 5500, null, 18, 'https://images.unsplash.com/photo-1570087935869-9da023b71b6c?w=600', false, 'home-living'),
  ('Skincare Set', 'skincare-set', 'Complete skincare routine: cleanser, toner, moisturizer.', 2200, 1899, 50, 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600', true, 'beauty'),
  ('Best of Bangla Stories', 'best-of-bangla-stories', 'Collection of timeless Bangla short stories.', 450, 399, 100, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600', false, 'books'),
  ('LED Desk Lamp', 'led-desk-lamp', 'Adjustable LED desk lamp with USB port.', 1500, 1199, 45, 'https://images.unsplash.com/photo-1565636192335-a3c97cba49a4?w=600', false, 'home-living')
) as p(name, slug, description, price, discount_price, stock, image_url, is_featured, cat)
on conflict (slug) do nothing;

-- =====================================================================
-- HOW TO MAKE YOURSELF ADMIN:
-- 1. Sign up via the app first.
-- 2. Run in SQL editor (replace email):
--    update public.profiles set role = 'admin'
--    where id = (select id from auth.users where email = 'you@example.com');
-- =====================================================================
