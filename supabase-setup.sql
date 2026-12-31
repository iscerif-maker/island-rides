-- =================================================================
-- Island Panda (Koh Rong): Complete Supabase Production Setup
-- Storage CDN, Realtime Multi-Device Sync & Orders / Fleet Database
-- =================================================================

-- 1. Create the public storage bucket for restaurant covers, dish photos & KHQR codes
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'restaurant-assets',
  'restaurant-assets',
  true,
  10485760, -- 10MB limit
  ARRAY['image/webp', 'image/jpeg', 'image/png', 'image/gif']
)
ON CONFLICT (id) DO UPDATE
SET public = true,
    file_size_limit = 10485760,
    allowed_mime_types = ARRAY['image/webp', 'image/jpeg', 'image/png', 'image/gif'];

-- 2. Storage Bucket Policies
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'buckets' AND schemaname = 'storage' AND policyname = 'Allow public select on buckets'
  ) THEN
    CREATE POLICY "Allow public select on buckets" ON storage.buckets FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'Public Read restaurant-assets'
  ) THEN
    CREATE POLICY "Public Read restaurant-assets" ON storage.objects FOR SELECT USING (bucket_id = 'restaurant-assets');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'Public Insert restaurant-assets'
  ) THEN
    CREATE POLICY "Public Insert restaurant-assets" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'restaurant-assets');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'Public Update restaurant-assets'
  ) THEN
    CREATE POLICY "Public Update restaurant-assets" ON storage.objects FOR UPDATE USING (bucket_id = 'restaurant-assets');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'Public Delete restaurant-assets'
  ) THEN
    CREATE POLICY "Public Delete restaurant-assets" ON storage.objects FOR DELETE USING (bucket_id = 'restaurant-assets');
  END IF;
END $$;

-- 3. Production Orders Table
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  customer_name TEXT,
  customer_phone TEXT,
  delivery_district TEXT NOT NULL,
  restaurant_id TEXT NOT NULL,
  restaurant_name TEXT NOT NULL,
  restaurant_district TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal NUMERIC NOT NULL,
  delivery_fee NUMERIC NOT NULL,
  total NUMERIC NOT NULL,
  payment_method TEXT NOT NULL,
  stripe_details JSONB,
  payout_details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Restaurants & Menus Table
CREATE TABLE IF NOT EXISTS public.restaurants (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  district TEXT NOT NULL,
  cover_image TEXT,
  khqr_image TEXT,
  bakong_account_id TEXT,
  khqr_merchant_name TEXT,
  phone TEXT,
  rating NUMERIC DEFAULT 4.8,
  review_count INT DEFAULT 0,
  categories JSONB DEFAULT '[]'::jsonb,
  operating_hours JSONB,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Drivers Fleet Table
CREATE TABLE IF NOT EXISTS public.drivers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  district TEXT NOT NULL,
  vehicle_type TEXT DEFAULT 'motorbike',
  status TEXT DEFAULT 'available',
  khqr_image TEXT,
  bakong_account_id TEXT,
  khqr_recipient_name TEXT,
  rating NUMERIC DEFAULT 5.0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Automated Instant KHQR Payouts Ledger
CREATE TABLE IF NOT EXISTS public.payouts (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  recipient_type TEXT NOT NULL,
  recipient_id TEXT NOT NULL,
  recipient_name TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  trigger_event TEXT NOT NULL,
  tx_hash TEXT NOT NULL,
  status TEXT DEFAULT 'paid',
  bakong_account_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Enable Supabase Realtime Broadcasting
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'orders') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'restaurants') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.restaurants;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'drivers') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.drivers;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'payouts') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.payouts;
  END IF;
END $$;

-- 8. Row Level Security (RLS) Policies
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payouts ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'orders' AND schemaname = 'public' AND policyname = 'Allow public read orders') THEN
    CREATE POLICY "Allow public read orders" ON public.orders FOR SELECT USING (true);
    CREATE POLICY "Allow public write orders" ON public.orders FOR ALL USING (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'restaurants' AND schemaname = 'public' AND policyname = 'Allow public read restaurants') THEN
    CREATE POLICY "Allow public read restaurants" ON public.restaurants FOR SELECT USING (true);
    CREATE POLICY "Allow public write restaurants" ON public.restaurants FOR ALL USING (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'drivers' AND schemaname = 'public' AND policyname = 'Allow public read drivers') THEN
    CREATE POLICY "Allow public read drivers" ON public.drivers FOR SELECT USING (true);
    CREATE POLICY "Allow public write drivers" ON public.drivers FOR ALL USING (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'payouts' AND schemaname = 'public' AND policyname = 'Allow public read payouts') THEN
    CREATE POLICY "Allow public read payouts" ON public.payouts FOR SELECT USING (true);
    CREATE POLICY "Allow public write payouts" ON public.payouts FOR ALL USING (true);
  END IF;
END $$;
