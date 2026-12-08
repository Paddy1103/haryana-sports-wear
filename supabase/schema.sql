-- ============================================================
-- Haryana Sports Wear — Supabase Database & Storage Setup
-- Run this entire script once in Supabase Dashboard -> SQL Editor
-- ============================================================

-- 1. Products Catalogue Table
create table if not exists public.products (
  id text primary key,
  name text not null,
  tagline text default '',
  category text not null,
  sport text not null,
  gender text default 'Unisex',
  price numeric not null,
  original_price numeric,
  discount text default '',
  rating numeric default 5.0,
  reviews_count integer default 1,
  badge text default '',
  in_stock boolean default true,
  stock_quantity integer default 25,
  sold_count integer default 0,
  low_stock_threshold integer default 5,
  featured boolean default false,
  image text not null,
  images jsonb default '[]'::jsonb,
  video_url text default '',
  sizes jsonb default '["M","L","XL"]'::jsonb,
  colors jsonb default '[]'::jsonb,
  features jsonb default '[]'::jsonb,
  tech_specs jsonb default '[]'::jsonb,
  care jsonb default '[]'::jsonb,
  description text default '',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Safe upgrade if products table already exists
alter table public.products add column if not exists stock_quantity integer default 25;
alter table public.products add column if not exists sold_count integer default 0;
alter table public.products add column if not exists low_stock_threshold integer default 5;

-- 2. Customer Orders Table
create table if not exists public.orders (
  order_number text primary key,
  date timestamptz default now(),
  items jsonb not null,
  subtotal numeric not null,
  coupon_discount numeric default 0,
  coupon_code text,
  shipping_cost numeric default 0,
  final_total numeric not null,
  customer jsonb not null,
  payment_method text not null,
  payment_status text not null,
  payment_details jsonb default '{}'::jsonb,
  status text not null default 'Confirmed & In Production',
  created_at timestamptz default now()
);

-- Safe upgrade if orders table already exists
alter table public.orders add column if not exists payment_details jsonb default '{}'::jsonb;

-- 2b. Mobile OTP Verification Table (Free server-backed OTP with 5-minute expiry)
create table if not exists public.otp_codes (
  id bigint generated always as identity primary key,
  phone text not null,
  role text not null default 'customer',
  otp_code text not null,
  expires_at timestamptz not null,
  used boolean default false,
  created_at timestamptz default now()
);

-- 2c. Users Table (Customers & Admins logged in via mobile OTP)
create table if not exists public.users (
  phone text primary key,
  name text default 'Customer',
  role text not null default 'customer',
  last_login timestamptz default now(),
  created_at timestamptz default now()
);

-- 2d. Store Settings Table (Stores Admin-configured Merchant UPI ID, etc.)
create table if not exists public.store_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz default now()
);

-- 3. Enable Row Level Security (All reads/writes go via Vercel /api/* using service role key)
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.otp_codes enable row level security;
alter table public.users enable row level security;
alter table public.store_settings enable row level security;

-- 3b. Ensure service_role has full schema & table privileges
grant usage on schema public to service_role;
grant all privileges on table public.products to service_role;
grant all privileges on table public.orders to service_role;
grant all privileges on table public.otp_codes to service_role;
grant all privileges on table public.users to service_role;
grant all privileges on table public.store_settings to service_role;
grant usage, select on all sequences in schema public to service_role;

-- 4. Create Public Storage Bucket for Product Photos & Videos
insert into storage.buckets (id, name, public, file_size_limit)
values ('product-media', 'product-media', true, 52428800)
on conflict (id) do nothing;

-- 5. Seed the 5 Initial Products (Safe to re-run; skips existing IDs)
insert into public.products (
  id, name, tagline, category, sport, gender, price, original_price, discount,
  rating, reviews_count, badge, in_stock, featured, image, images, video_url,
  sizes, colors, tech_specs, care, description
) values
(
  'hsw-01',
  'Tactical Flight Bomber Jacket',
  'Waterproof Thermal Ballistic Nylon • Quilted Lining • Velcro Patch Panels',
  'airforce',
  'Indian Air Force (IAF)',
  'Unisex',
  2899,
  4499,
  '35% OFF',
  5.0,
  184,
  'Best Seller',
  true,
  true,
  'https://images.unsplash.com/photo-1556906781-9a412961c28c?q=80&w=800&auto=format&fit=crop',
  '["https://images.unsplash.com/photo-1556906781-9a412961c28c?q=80&w=800&auto=format&fit=crop","https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop","https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=800&auto=format&fit=crop"]'::jsonb,
  'https://assets.mixkit.co/videos/preview/mixkit-military-airplane-taking-off-during-sunset-41484-large.mp4',
  '["S","M","L","XL","2XL","3XL"]'::jsonb,
  '[{"name":"Air Force Navy","hex":"#1e3a8a","image":"https://images.unsplash.com/photo-1556906781-9a412961c28c?q=80&w=800&auto=format&fit=crop"},{"name":"Olive Green","hex":"#3f6212","image":"https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop"},{"name":"Blackout","hex":"#09090b","image":"https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=800&auto=format&fit=crop"}]'::jsonb,
  '[{"title":"Shell","value":"400D Water-Repellent Ballistic Nylon"},{"title":"Lining","value":"Diamond quilted thermo-insulated fleece"},{"title":"Velcro Zones","value":"Chest & bicep patch panels for name and badges"},{"title":"Zippers","value":"Heavy duty all-brass utility zippers"}]'::jsonb,
  '["Gentle cycle machine wash","Do not iron on velcro or insignia","Drip dry in shade"]'::jsonb,
  'High performance thermal flight bomber jacket supplied by Haryana Sports Wear, Halwara. 400D thermal ballistic nylon with chest and arm velcro panels for badges and emblems.'
),
(
  'hsw-02',
  'Olive Green Parade & Training Tracksuit',
  'Heavy Poly-Cotton • Contrast Distinct Trim • Anti-Shrink Fit',
  'army',
  'Indian Army',
  'Men',
  2499,
  3899,
  '36% OFF',
  4.9,
  245,
  'Popular',
  true,
  true,
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop',
  '["https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop","https://images.unsplash.com/photo-1556906781-9a412961c28c?q=80&w=800&auto=format&fit=crop"]'::jsonb,
  'https://assets.mixkit.co/videos/preview/mixkit-soldiers-marching-in-a-parade-42200-large.mp4',
  '["S","M","L","XL","2XL","3XL"]'::jsonb,
  '[{"name":"Olive Green (OG)","hex":"#3f6212","image":"https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop"},{"name":"Dark Camo","hex":"#1c1917","image":"https://images.unsplash.com/photo-1556906781-9a412961c28c?q=80&w=800&auto=format&fit=crop"}]'::jsonb,
  '[{"title":"Material","value":"320 GSM Heavy-Duty Poly-Cotton Interlock"},{"title":"Piping","value":"High-density contrast trim"},{"title":"Ankles","value":"Quick-zip bottoms for easy shoe fit"}]'::jsonb,
  '["Tough wash compatible","Wash with similar OG colors","Iron medium"]'::jsonb,
  'Durable and comfortable physical conditioning tracksuit. Engineered for everyday workouts and drill practice with crease-resistant interlock fabric.'
),
(
  'hsw-03',
  'Air Force Moisture-Wick PT Training Kit',
  'Sky Blue Dry-Tech • Sweat Defense • Breathable Athletic Fit',
  'airforce',
  'Indian Air Force (IAF)',
  'Unisex',
  1399,
  1999,
  '30% OFF',
  4.9,
  160,
  'Featured',
  true,
  true,
  'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=800&auto=format&fit=crop',
  '["https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=800&auto=format&fit=crop","https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=800&auto=format&fit=crop"]'::jsonb,
  'https://assets.mixkit.co/videos/preview/mixkit-airplane-taking-off-seen-from-behind-41483-large.mp4',
  '["S","M","L","XL","2XL"]'::jsonb,
  '[{"name":"Sky Blue & Navy","hex":"#0284c7","image":"https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=800&auto=format&fit=crop"},{"name":"Deep Royal Blue","hex":"#1e3a8a","image":"https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=800&auto=format&fit=crop"}]'::jsonb,
  '[{"title":"Material","value":"180 GSM Hyper-Breathe Micro-Poly"},{"title":"Print","value":"Non-fade colorfast sublimation"},{"title":"Lining","value":"Anti-chafing inner compression brief"}]'::jsonb,
  '["Machine wash cold","Fast air dry in 20 minutes"]'::jsonb,
  'Designed for high exertion physical conditioning (PT) and outdoor athletics. Wicks perspiration rapidly under high heat and strenuous exercise.'
),
(
  'hsw-04',
  'Navy Athletic Singlet & PT Shorts Set',
  'Salt-Resistant Hydro-Knit • Fast Drying • Golden Anchor Insignia',
  'navy',
  'Indian Navy',
  'Men',
  999,
  1499,
  '33% OFF',
  4.8,
  132,
  'New Arrival',
  true,
  true,
  'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=800&auto=format&fit=crop',
  '["https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=800&auto=format&fit=crop"]'::jsonb,
  'https://assets.mixkit.co/videos/preview/mixkit-ship-sailing-in-the-ocean-at-sunset-41712-large.mp4',
  '["S","M","L","XL","2XL"]'::jsonb,
  '[{"name":"Fleet White & Navy","hex":"#ffffff","image":"https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=800&auto=format&fit=crop"},{"name":"Oceanic Navy","hex":"#0f172a","image":"https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=800&auto=format&fit=crop"}]'::jsonb,
  '[{"title":"Treatment","value":"Hydro-Shield Anti-Moisture Finish"},{"title":"Emblem","value":"Reflective Golden Anchor print on left chest"},{"title":"Seams","value":"Friction-free seamless armpit routing"}]'::jsonb,
  '["Cold or warm wash","No fabric softeners needed"]'::jsonb,
  'Built for sports enthusiasts and naval personnel. Anti-humidity finish prevents stiffness caused by damp conditions and intense workouts.'
),
(
  'hsw-05',
  'Tactical Athletic Compression Armour',
  'Muscular Support • 6-Thread Flatlock Stitching • Breathable Camo',
  'pt-gear',
  'Physical Training & Conditioning',
  'Men',
  1499,
  2299,
  '35% OFF',
  5.0,
  198,
  'Top Rated',
  true,
  true,
  'https://images.unsplash.com/photo-1548690312-e3b507d8c110?q=80&w=800&auto=format&fit=crop',
  '["https://images.unsplash.com/photo-1548690312-e3b507d8c110?q=80&w=800&auto=format&fit=crop"]'::jsonb,
  'https://assets.mixkit.co/videos/preview/mixkit-soldiers-running-in-tactical-formation-42202-large.mp4',
  '["S","M","L","XL","2XL"]'::jsonb,
  '[{"name":"Digital Woodland Camo","hex":"#27272a","image":"https://images.unsplash.com/photo-1548690312-e3b507d8c110?q=80&w=800&auto=format&fit=crop"},{"name":"Stealth Black Commando","hex":"#000000","image":"https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=800&auto=format&fit=crop"}]'::jsonb,
  '[{"title":"Compression Power","value":"20-25 mmHg medical tactical grade"},{"title":"Abrasion Pads","value":"Reinforced forearm and elbow friction resistance"},{"title":"Thermal Range","value":"-5°C cold mountain to +45°C plains"}]'::jsonb,
  '["Machine wash cold","Line dry in shade"]'::jsonb,
  'Tactical base-layer engineered for Indian Special Forces (IAF Garud, Army Para SF, Navy MARCOS). Provides upper-torso muscular alignment during heavy load marches and obstacle assault drills.'
)
on conflict (id) do nothing;
