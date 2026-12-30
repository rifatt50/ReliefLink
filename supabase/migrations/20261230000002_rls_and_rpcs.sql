-- ReliefLink Row Level Security & Workflow RPCs
-- Matches docs/ARCHITECTURE.md §5.2 - §5.4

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
