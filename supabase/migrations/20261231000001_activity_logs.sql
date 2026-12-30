-- ReliefLink Append-Only Activity & Audit Log Table
-- Run in Supabase SQL Editor or via Supabase CLI migrations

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

-- Synthetic initial audit log entries for immediate demo visibility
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
