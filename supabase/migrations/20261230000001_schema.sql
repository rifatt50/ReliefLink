-- ReliefLink Core Schema Migration
-- Matches docs/ARCHITECTURE.md §4 and docs/PRD.md v1.0

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Enums
CREATE TYPE public.user_role AS ENUM ('admin', 'coordinator', 'volunteer');

CREATE TYPE public.item_category AS ENUM (
  'food',
  'water',
  'medicine',
  'hygiene',
  'shelter',
  'clothing',
  'other'
);

CREATE TYPE public.delivery_status AS ENUM ('planned', 'delivered');

CREATE TYPE public.post_type AS ENUM ('offer', 'request');

CREATE TYPE public.post_status AS ENUM ('open', 'claimed', 'fulfilled');

-- 2. Tables
CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE CHECK (char_length(trim(name)) > 0),
  type text NOT NULL CHECK (char_length(trim(type)) > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (char_length(trim(full_name)) > 0),
  role public.user_role NOT NULL,
  org_id uuid REFERENCES public.organizations (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT profiles_org_required_for_non_admin CHECK (
    role = 'admin' OR org_id IS NOT NULL
  )
);

CREATE TABLE public.areas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(trim(name)) > 0),
  upazila text NOT NULL CHECK (char_length(trim(upazila)) > 0),
  district text NOT NULL CHECK (char_length(trim(district)) > 0),
  lat double precision NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lng double precision NOT NULL CHECK (lng BETWEEN -180 AND 180),
  affected_households integer NOT NULL CHECK (affected_households >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (name, upazila, district)
);

CREATE TABLE public.deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  area_id uuid NOT NULL REFERENCES public.areas (id) ON DELETE CASCADE,
  org_id uuid NOT NULL REFERENCES public.organizations (id) ON DELETE CASCADE,
  created_by uuid REFERENCES public.profiles (id) ON DELETE SET NULL,
  item_category public.item_category NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  households_reached integer NOT NULL CHECK (households_reached >= 0),
  delivery_date date NOT NULL,
  status public.delivery_status NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.exchange_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type public.post_type NOT NULL,
  org_id uuid NOT NULL REFERENCES public.organizations (id) ON DELETE CASCADE,
  area_id uuid REFERENCES public.areas (id) ON DELETE SET NULL,
  item_category public.item_category NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  status public.post_status NOT NULL DEFAULT 'open',
  claimed_by_org_id uuid REFERENCES public.organizations (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT exchange_claimed_org_consistency CHECK (
    (status = 'open' AND claimed_by_org_id IS NULL) OR
    (status IN ('claimed', 'fulfilled') AND claimed_by_org_id IS NOT NULL AND claimed_by_org_id <> org_id)
  )
);

CREATE TABLE public.app_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  coverage_window_days integer NOT NULL DEFAULT 7 CHECK (coverage_window_days > 0),
  covered_threshold_pct integer NOT NULL DEFAULT 70 CHECK (covered_threshold_pct BETWEEN 1 AND 100),
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.app_settings (id, coverage_window_days, covered_threshold_pct)
VALUES (1, 7, 70)
ON CONFLICT (id) DO NOTHING;

-- 3. Indexes
CREATE INDEX idx_deliveries_area_date
  ON public.deliveries (area_id, delivery_date DESC);

CREATE INDEX idx_deliveries_org_id
  ON public.deliveries (org_id);

CREATE INDEX idx_deliveries_status
  ON public.deliveries (status);

CREATE INDEX idx_exchange_posts_status
  ON public.exchange_posts (status);

-- 4. Coverage Summary View (security_invoker = true)
CREATE OR REPLACE VIEW public.area_coverage
WITH (security_invoker = true) AS
SELECT
  a.id AS area_id,
  a.name,
  a.upazila,
  a.district,
  a.lat,
  a.lng,
  a.affected_households,
  COALESCE(
    SUM(
      CASE
        WHEN d.status = 'delivered'
         AND d.delivery_date >= (CURRENT_DATE - (COALESCE(s.coverage_window_days, 7) - 1))
        THEN d.households_reached
        ELSE 0
      END
    ),
    0
  )::integer AS households_reached,
  COUNT(
    CASE
      WHEN d.status = 'delivered'
       AND d.delivery_date >= (CURRENT_DATE - (COALESCE(s.coverage_window_days, 7) - 1))
      THEN 1
    END
  )::integer AS delivered_count,
  COUNT(
    CASE
      WHEN d.status = 'planned'
       AND d.delivery_date >= (CURRENT_DATE - (COALESCE(s.coverage_window_days, 7) - 1))
      THEN 1
    END
  )::integer AS planned_count
FROM public.areas a
CROSS JOIN (
  SELECT coverage_window_days
  FROM public.app_settings
  WHERE id = 1
) s
LEFT JOIN public.deliveries d ON d.area_id = a.id
GROUP BY a.id, a.name, a.upazila, a.district, a.lat, a.lng, a.affected_households;
