-- ReliefLink Combined Setup SQL (Schema + RLS + Workflow RPCs)
-- Paste this entire file into Supabase Dashboard -> SQL Editor and click Run.
-- Applies:
--   1. supabase/migrations/20261230000001_schema.sql
--   2. supabase/migrations/20261230000002_rls_and_rpcs.sql

-- =====================================================================
-- PART 1: Core Schema, Enums, Constraints, Indexes & area_coverage View
-- =====================================================================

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

-- =====================================================================
-- PART 2: Role Helpers, Row Level Security & Workflow RPCs
-- =====================================================================

-- 1. Role & Organization Helpers (SECURITY DEFINER to avoid recursive RLS lookups)
CREATE OR REPLACE FUNCTION public.auth_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.auth_org()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT org_id FROM public.profiles WHERE id = auth.uid();
$$;

REVOKE ALL ON FUNCTION public.auth_role() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.auth_role() TO anon, authenticated;

REVOKE ALL ON FUNCTION public.auth_org() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.auth_org() TO anon, authenticated;

-- 2. Enable RLS on every table
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exchange_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- 3. Public Read Policies (no personal data exists in public tables)
CREATE POLICY "Public read organizations"
  ON public.organizations FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read areas"
  ON public.areas FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read deliveries"
  ON public.deliveries FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read app_settings"
  ON public.app_settings FOR SELECT
  TO anon, authenticated
  USING (true);

-- 4. Authenticated Read Policies
CREATE POLICY "Authenticated read exchange_posts"
  ON public.exchange_posts FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Read own profile or admin reads all"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.auth_role() = 'admin');

-- 5. Insert Policies
CREATE POLICY "Org members or admin can insert deliveries"
  ON public.deliveries FOR INSERT
  TO authenticated
  WITH CHECK (
    public.auth_role() = 'admin'
    OR (
      public.auth_role() IN ('coordinator', 'volunteer')
      AND org_id = public.auth_org()
      AND created_by = auth.uid()
    )
  );

CREATE POLICY "Coordinators or admin can insert exchange_posts"
  ON public.exchange_posts FOR INSERT
  TO authenticated
  WITH CHECK (
    public.auth_role() = 'admin'
    OR (
      public.auth_role() = 'coordinator'
      AND org_id = public.auth_org()
      AND status = 'open'
      AND claimed_by_org_id IS NULL
    )
  );

-- 6. Admin-only UPDATE and DELETE across all tables (PRD F2 / A6)
CREATE POLICY "Admin update organizations"
  ON public.organizations FOR UPDATE
  TO authenticated
  USING (public.auth_role() = 'admin')
  WITH CHECK (public.auth_role() = 'admin');

CREATE POLICY "Admin delete organizations"
  ON public.organizations FOR DELETE
  TO authenticated
  USING (public.auth_role() = 'admin');

CREATE POLICY "Admin insert organizations"
  ON public.organizations FOR INSERT
  TO authenticated
  WITH CHECK (public.auth_role() = 'admin');

CREATE POLICY "Admin manage profiles"
  ON public.profiles FOR ALL
  TO authenticated
  USING (public.auth_role() = 'admin')
  WITH CHECK (public.auth_role() = 'admin');

CREATE POLICY "Admin insert areas"
  ON public.areas FOR INSERT
  TO authenticated
  WITH CHECK (public.auth_role() = 'admin');

CREATE POLICY "Admin update areas"
  ON public.areas FOR UPDATE
  TO authenticated
  USING (public.auth_role() = 'admin')
  WITH CHECK (public.auth_role() = 'admin');

CREATE POLICY "Admin delete areas"
  ON public.areas FOR DELETE
  TO authenticated
  USING (public.auth_role() = 'admin');

CREATE POLICY "Admin update deliveries"
  ON public.deliveries FOR UPDATE
  TO authenticated
  USING (public.auth_role() = 'admin')
  WITH CHECK (public.auth_role() = 'admin');

CREATE POLICY "Admin delete deliveries"
  ON public.deliveries FOR DELETE
  TO authenticated
  USING (public.auth_role() = 'admin');

CREATE POLICY "Admin update exchange_posts"
  ON public.exchange_posts FOR UPDATE
  TO authenticated
  USING (public.auth_role() = 'admin')
  WITH CHECK (public.auth_role() = 'admin');

CREATE POLICY "Admin delete exchange_posts"
  ON public.exchange_posts FOR DELETE
  TO authenticated
  USING (public.auth_role() = 'admin');

CREATE POLICY "Admin update app_settings"
  ON public.app_settings FOR UPDATE
  TO authenticated
  USING (public.auth_role() = 'admin')
  WITH CHECK (public.auth_role() = 'admin');

-- 7. Narrow Workflow RPCs (PRD A6: status-only transitions without edit rights)
CREATE OR REPLACE FUNCTION public.mark_delivered(p_delivery_id uuid)
RETURNS public.deliveries
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role public.user_role := public.auth_role();
  v_org uuid := public.auth_org();
  v_row public.deliveries;
BEGIN
  IF auth.uid() IS NULL OR v_role IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_row FROM public.deliveries WHERE id = p_delivery_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Delivery not found' USING ERRCODE = 'P0002';
  END IF;

  IF v_role <> 'admin' AND (v_role NOT IN ('coordinator', 'volunteer') OR v_row.org_id IS DISTINCT FROM v_org) THEN
    RAISE EXCEPTION 'Not authorized to update this organization delivery' USING ERRCODE = '42501';
  END IF;

  IF v_row.status <> 'planned' THEN
    RAISE EXCEPTION 'Only planned deliveries can be marked as delivered' USING ERRCODE = '22023';
  END IF;

  UPDATE public.deliveries
  SET status = 'delivered'
  WHERE id = p_delivery_id
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.claim_post(p_post_id uuid)
RETURNS public.exchange_posts
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role public.user_role := public.auth_role();
  v_org uuid := public.auth_org();
  v_row public.exchange_posts;
BEGIN
  IF auth.uid() IS NULL OR v_role IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  IF v_role NOT IN ('coordinator', 'admin') OR (v_role = 'coordinator' AND v_org IS NULL) THEN
    RAISE EXCEPTION 'Only coordinators can claim exchange posts' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_row FROM public.exchange_posts WHERE id = p_post_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Exchange post not found' USING ERRCODE = 'P0002';
  END IF;

  IF v_row.status <> 'open' THEN
    RAISE EXCEPTION 'Only open posts can be claimed' USING ERRCODE = '22023';
  END IF;

  IF v_row.org_id = v_org THEN
    RAISE EXCEPTION 'Cannot claim your own organization post' USING ERRCODE = '22023';
  END IF;

  UPDATE public.exchange_posts
  SET status = 'claimed',
      claimed_by_org_id = v_org
  WHERE id = p_post_id
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.fulfill_post(p_post_id uuid)
RETURNS public.exchange_posts
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role public.user_role := public.auth_role();
  v_org uuid := public.auth_org();
  v_row public.exchange_posts;
BEGIN
  IF auth.uid() IS NULL OR v_role IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_row FROM public.exchange_posts WHERE id = p_post_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Exchange post not found' USING ERRCODE = 'P0002';
  END IF;

  IF v_role <> 'admin' AND (v_role <> 'coordinator' OR v_row.org_id IS DISTINCT FROM v_org) THEN
    RAISE EXCEPTION 'Only the posting coordinator or admin can mark fulfilled' USING ERRCODE = '42501';
  END IF;

  IF v_row.status <> 'claimed' THEN
    RAISE EXCEPTION 'Only claimed posts can be fulfilled' USING ERRCODE = '22023';
  END IF;

  UPDATE public.exchange_posts
  SET status = 'fulfilled'
  WHERE id = p_post_id
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.mark_delivered(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.mark_delivered(uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.claim_post(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_post(uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.fulfill_post(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.fulfill_post(uuid) TO authenticated;


-- ============================================================================
-- Append-Only Activity & Audit Log Table
-- ============================================================================

DO $$
BEGIN
  CREATE TYPE public.activity_action AS ENUM (
    'delivery_created',
    'delivery_marked_delivered',
    'delivery_updated',
    'delivery_deleted',
    'exchange_created',
    'exchange_claimed',
    'exchange_fulfilled',
    'exchange_updated',
    'exchange_deleted',
    'area_created',
    'area_updated',
    'area_deleted',
    'org_created',
    'org_updated',
    'org_deleted',
    'user_created',
    'user_updated',
    'user_deleted',
    'settings_updated'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS public.activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles (id) ON DELETE SET NULL,
  actor_name text NOT NULL CHECK (char_length(trim(actor_name)) > 0),
  actor_email text,
  actor_role public.user_role NOT NULL,
  org_id uuid REFERENCES public.organizations (id) ON DELETE SET NULL,
  org_name text,
  action public.activity_action NOT NULL,
  entity_type text NOT NULL CHECK (
    entity_type IN (
      'delivery',
      'exchange_post',
      'area',
      'organization',
      'user',
      'settings'
    )
  ),
  entity_id uuid,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_org_created
  ON public.activity_logs (org_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created
  ON public.activity_logs (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_activity_logs_entity_created
  ON public.activity_logs (entity_type, created_at DESC);

REVOKE ALL ON TABLE public.activity_logs FROM anon;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.activity_logs FROM authenticated;
GRANT SELECT ON TABLE public.activity_logs TO authenticated;

ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members read own org activity or admin reads all"
  ON public.activity_logs;

CREATE POLICY "Members read own org activity or admin reads all"
  ON public.activity_logs FOR SELECT
  TO authenticated
  USING (
    public.auth_role() = 'admin'
    OR (org_id IS NOT NULL AND org_id = public.auth_org())
  );

INSERT INTO public.activity_logs (
  id,
  actor_name,
  actor_email,
  actor_role,
  org_id,
  org_name,
  action,
  entity_type,
  entity_id,
  metadata,
  created_at
) VALUES
  (
    '55555555-5555-4555-8555-555555555501',
    'Tariqul Islam',
    'coord.a@relieflink.demo',
    'coordinator',
    '11111111-1111-4111-8111-111111111101',
    'Feni Youth Relief Network',
    'delivery_created',
    'delivery',
    '33333333-3333-4333-8333-333333333307',
    '{"areaName":"Fulgazi Bazar","district":"Feni","itemCategory":"hygiene","quantity":120,"householdsReached":120,"status":"planned","deliveryDate":"2026-12-31"}'::jsonb,
    now() - interval '35 minutes'
  ),
  (
    '55555555-5555-4555-8555-555555555502',
    'Mahmud Hasan',
    'volunteer.a@relieflink.demo',
    'volunteer',
    '11111111-1111-4111-8111-111111111101',
    'Feni Youth Relief Network',
    'delivery_marked_delivered',
    'delivery',
    '33333333-3333-4333-8333-333333333301',
    '{"areaName":"Chhagalnaiya Highway","district":"Feni","itemCategory":"food","quantity":180,"householdsReached":180}'::jsonb,
    now() - interval '2 hours'
  ),
  (
    '55555555-5555-4555-8555-555555555503',
    'Tariqul Islam',
    'coord.a@relieflink.demo',
    'coordinator',
    '11111111-1111-4111-8111-111111111101',
    'Feni Youth Relief Network',
    'exchange_created',
    'exchange_post',
    '44444444-4444-4444-8444-444444444401',
    '{"postType":"offer","itemCategory":"water","quantity":250,"areaName":"Fulgazi Bazar"}'::jsonb,
    now() - interval '4 hours'
  ),
  (
    '55555555-5555-4555-8555-555555555504',
    'Farhana Akter',
    'coord.b@relieflink.demo',
    'coordinator',
    '11111111-1111-4111-8111-111111111102',
    'Noakhali Volunteer Collective',
    'delivery_created',
    'delivery',
    '33333333-3333-4333-8333-333333333309',
    '{"areaName":"Parshuram Sadar","district":"Feni","itemCategory":"water","quantity":180,"householdsReached":160,"status":"planned","deliveryDate":"2026-12-31"}'::jsonb,
    now() - interval '5 hours'
  ),
  (
    '55555555-5555-4555-8555-555555555505',
    'Farhana Akter',
    'coord.b@relieflink.demo',
    'coordinator',
    '11111111-1111-4111-8111-111111111102',
    'Noakhali Volunteer Collective',
    'exchange_claimed',
    'exchange_post',
    '44444444-4444-4444-8444-444444444403',
    '{"postType":"offer","itemCategory":"shelter","quantity":75,"areaName":"Chowmuhani Hub","ownerOrgName":"Coastal Care Bangladesh"}'::jsonb,
    now() - interval '8 hours'
  ),
  (
    '55555555-5555-4555-8555-555555555506',
    'Nusrat Jahan',
    'coord.c@relieflink.demo',
    'coordinator',
    '11111111-1111-4111-8111-111111111103',
    'SEU Student Aid Society',
    'exchange_created',
    'exchange_post',
    '44444444-4444-4444-8444-444444444404',
    '{"postType":"request","itemCategory":"hygiene","quantity":120,"areaName":"Box Mahmud Interior"}'::jsonb,
    now() - interval '11 hours'
  ),
  (
    '55555555-5555-4555-8555-555555555507',
    'Rashedul Karim',
    'coord.d@relieflink.demo',
    'coordinator',
    '11111111-1111-4111-8111-111111111104',
    'Coastal Care Bangladesh',
    'delivery_created',
    'delivery',
    '33333333-3333-4333-8333-333333333303',
    '{"areaName":"Chowmuhani Hub","district":"Noakhali","itemCategory":"food","quantity":420,"householdsReached":420,"status":"delivered"}'::jsonb,
    now() - interval '16 hours'
  ),
  (
    '55555555-5555-4555-8555-555555555508',
    'Dr. Samira Chowdhury',
    'coord.e@relieflink.demo',
    'coordinator',
    '11111111-1111-4111-8111-111111111105',
    'Delta Medical & Water Trust',
    'delivery_created',
    'delivery',
    '33333333-3333-4333-8333-333333333304',
    '{"areaName":"Feni Sadar South","district":"Feni","itemCategory":"medicine","quantity":500,"householdsReached":450,"status":"delivered"}'::jsonb,
    now() - interval '22 hours'
  ),
  (
    '55555555-5555-4555-8555-555555555509',
    'Nadia Rahman (District Coordinator)',
    'admin@relieflink.demo',
    'admin',
    NULL,
    NULL,
    'area_created',
    'area',
    '22222222-2222-4222-8222-222222222213',
    '{"areaName":"Nijhum Dwip Ward 4","upazila":"Hatiya","district":"Noakhali","affectedHouseholds":420}'::jsonb,
    now() - interval '1 day 6 hours'
  ),
  (
    '55555555-5555-4555-8555-555555555510',
    'Nadia Rahman (District Coordinator)',
    'admin@relieflink.demo',
    'admin',
    NULL,
    NULL,
    'settings_updated',
    'settings',
    NULL,
    '{"coverageWindowDays":7,"coveredThresholdPct":70}'::jsonb,
    now() - interval '2 days'
  )
ON CONFLICT (id) DO NOTHING;
