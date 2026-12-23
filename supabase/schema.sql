-- SmartRecom: Supabase PostgreSQL Schema
-- Privacy-first: uses anonymous UUIDs instead of PII/real names.

create extension if not exists "uuid-ossp";

-- 1. Products Catalog
create table if not exists public.products (
  id text primary key,
  name text not null,
  description text not null,
  price numeric(10, 2) not null,
  original_price numeric(10, 2),
  category text not null,
  brand text not null,
  rating numeric(3, 2) default 4.5,
  review_count integer default 0,
  popularity_score numeric(5, 2) default 50.0,
  image_url text not null,
  tags text[] default '{}',
  in_stock boolean default true,
  created_at timestamptz default now()
);

-- 2. Anonymous Users (Privacy-first UUIDs)
create table if not exists public.anonymous_users (
  id uuid primary key default uuid_generate_v4(),
  onboarded boolean default false,
  preferences jsonb default '{"priceSensitivity": "balanced", "discoverDiversity": true, "notificationsEnabled": true}'::jsonb,
  created_at timestamptz default now(),
  last_active_at timestamptz default now()
);

-- 3. User Interests (Cold-Start Onboarding: min 3 categories)
create table if not exists public.user_interests (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.anonymous_users(id) on delete cascade,
  category text not null,
  created_at timestamptz default now(),
  unique(user_id, category)
);

-- 4. Product Likes
create table if not exists public.product_likes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.anonymous_users(id) on delete cascade,
  product_id text references public.products(id) on delete cascade,
  created_at timestamptz default now(),
  unique(user_id, product_id)
);

-- 5. Product Ratings (1 to 5 stars)
create table if not exists public.product_ratings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.anonymous_users(id) on delete cascade,
  product_id text references public.products(id) on delete cascade,
  rating integer not null check (rating >= 1 and rating <= 5),
  updated_at timestamptz default now(),
  unique(user_id, product_id)
);

-- 6. Browsing History
create table if not exists public.browsing_history (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.anonymous_users(id) on delete cascade,
  product_id text references public.products(id) on delete cascade,
  view_count integer default 1,
  last_viewed_at timestamptz default now(),
  unique(user_id, product_id)
);

-- 7. Wishlists
create table if not exists public.wishlists (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.anonymous_users(id) on delete cascade,
  product_id text references public.products(id) on delete cascade,
  created_at timestamptz default now(),
  unique(user_id, product_id)
);

-- 8. Shopping Cart Items
create table if not exists public.cart_items (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.anonymous_users(id) on delete cascade,
  product_id text references public.products(id) on delete cascade,
  quantity integer not null default 1 check (quantity >= 1),
  updated_at timestamptz default now(),
  unique(user_id, product_id)
);

-- 9. Cached Recommendations & Explanations
create table if not exists public.recommendations (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.anonymous_users(id) on delete cascade,
  product_id text references public.products(id) on delete cascade,
  score numeric(6, 4) not null,
  content_score numeric(6, 4) default 0,
  collaborative_score numeric(6, 4) default 0,
  popularity_score numeric(6, 4) default 0,
  reason text not null,
  rank integer not null,
  generated_at timestamptz default now(),
  unique(user_id, product_id)
);

-- Enable Row Level Security with permissive anonymous-session policies for hackathon demo
alter table public.products enable row level security;
alter table public.anonymous_users enable row level security;
alter table public.user_interests enable row level security;
alter table public.product_likes enable row level security;
alter table public.product_ratings enable row level security;
alter table public.browsing_history enable row level security;
alter table public.wishlists enable row level security;
alter table public.cart_items enable row level security;
alter table public.recommendations enable row level security;

create policy "Public read products" on public.products for select using (true);
create policy "Public insert products" on public.products for insert with check (true);
create policy "Anon users full access" on public.anonymous_users for all using (true) with check (true);
create policy "User interests full access" on public.user_interests for all using (true) with check (true);
create policy "Product likes full access" on public.product_likes for all using (true) with check (true);
create policy "Product ratings full access" on public.product_ratings for all using (true) with check (true);
create policy "Browsing history full access" on public.browsing_history for all using (true) with check (true);
create policy "Wishlists full access" on public.wishlists for all using (true) with check (true);
create policy "Cart items full access" on public.cart_items for all using (true) with check (true);
create policy "Recommendations full access" on public.recommendations for all using (true) with check (true);
