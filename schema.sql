-- LIMON TOP-UP BD: Supabase SQL Editor-এ একবার চালান।
create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  game text not null,
  name text not null,
  price numeric(10,2) not null check (price >= 0),
  image_url text,
  stock integer not null default 0 check (stock >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  price numeric(10,2) not null,
  player_id text not null,
  customer_name text not null,
  customer_phone text not null,
  payment_method text not null check (payment_method in ('bKash','Nagad','Rocket')),
  sender_number text not null,
  transaction_id text not null,
  status text not null default 'pending' check (status in ('pending','processing','completed','cancelled')),
  created_at timestamptz not null default now()
);

create or replace function public.is_limon_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admin_users where user_id = auth.uid()); $$;

alter table public.products enable row level security;
alter table public.admin_users enable row level security;
alter table public.orders enable row level security;

drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products" on public.products for select using (active = true or public.is_limon_admin());
drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products for all to authenticated using (public.is_limon_admin()) with check (public.is_limon_admin());

drop policy if exists "Admins view own admin row" on public.admin_users;
create policy "Admins view own admin row" on public.admin_users for select to authenticated using (user_id = auth.uid());
-- Admin row প্রথমবার SQL Editor থেকে insert করবেন; public signup দিয়ে admin হওয়া যাবে না।

drop policy if exists "Customers submit orders" on public.orders;
create policy "Customers submit orders" on public.orders for insert to anon, authenticated with check (
  status = 'pending' and length(trim(player_id)) > 0 and length(trim(customer_name)) > 0
  and length(trim(customer_phone)) between 10 and 15 and length(trim(transaction_id)) > 0
);
drop policy if exists "Admins read orders" on public.orders;
create policy "Admins read orders" on public.orders for select to authenticated using (public.is_limon_admin());
drop policy if exists "Admins update orders" on public.orders;
create policy "Admins update orders" on public.orders for update to authenticated using (public.is_limon_admin()) with check (public.is_limon_admin());

-- Admin Auth user তৈরি করার পর নিচের লাইনটি নিজের Auth user UUID দিয়ে চালান:
-- insert into public.admin_users(user_id) values ('PASTE_AUTH_USER_UUID_HERE');

-- উদাহরণ পণ্য (নিজের আসল দাম যাচাই করে পরিবর্তন করুন):
insert into public.products(game,name,price,stock,active) values
('Free Fire','100 Diamonds',85,100,true),
('Free Fire','310 Diamonds',250,100,true),
('PUBG Mobile','60 UC',115,100,true),
('PUBG Mobile','325 UC',570,100,true),
('Mobile Legends','Weekly Pass',160,100,true)
on conflict do nothing;