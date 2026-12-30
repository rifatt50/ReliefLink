-- Synthetic seed data for ReliefLink (SEU CS Spark 2026)
-- All household counts, deliveries, and exchange posts are synthetic/simulated.

INSERT INTO public.app_settings (id, coverage_window_days, covered_threshold_pct)
VALUES (1, 7, 70)
ON CONFLICT (id) DO UPDATE
SET coverage_window_days = EXCLUDED.coverage_window_days,
    covered_threshold_pct = EXCLUDED.covered_threshold_pct;

INSERT INTO public.organizations (id, name, type) VALUES
  ('11111111-1111-4111-8111-111111111101', 'Feni Youth Relief Network', 'Volunteer Group'),
  ('11111111-1111-4111-8111-111111111102', 'Noakhali Volunteer Collective', 'Volunteer Group'),
  ('11111111-1111-4111-8111-111111111103', 'SEU Student Aid Society', 'Student Club'),
  ('11111111-1111-4111-8111-111111111104', 'Coastal Care Bangladesh', 'NGO'),
  ('11111111-1111-4111-8111-111111111105', 'Delta Medical & Water Trust', 'NGO')
ON CONFLICT (id) DO UPDATE
SET name = EXCLUDED.name,
    type = EXCLUDED.type;

INSERT INTO public.areas (id, name, upazila, district, lat, lng, affected_households) VALUES
  ('22222222-2222-4222-8222-222222222201', 'Fulgazi Bazar', 'Fulgazi', 'Feni', 23.138, 91.425, 400),
  ('22222222-2222-4222-8222-222222222202', 'Parshuram Sadar', 'Parshuram', 'Feni', 23.214, 91.445, 500),
  ('22222222-2222-4222-8222-222222222203', 'Chhagalnaiya Highway', 'Chhagalnaiya', 'Feni', 23.035, 91.515, 350),
  ('22222222-2222-4222-8222-222222222204', 'Feni Sadar South', 'Feni Sadar', 'Feni', 22.995, 91.398, 600),
  ('22222222-2222-4222-8222-222222222205', 'Sonagazi Char Darbesh', 'Sonagazi', 'Feni', 22.842, 91.388, 450),
  ('22222222-2222-4222-8222-222222222206', 'Daganbhuiyan East', 'Daganbhuiyan', 'Feni', 22.936, 91.298, 320),
  ('22222222-2222-4222-8222-222222222207', 'Munshirhat Union', 'Fulgazi', 'Feni', 23.112, 91.395, 280),
  ('22222222-2222-4222-8222-222222222208', 'Box Mahmud Interior', 'Parshuram', 'Feni', 23.182, 91.472, 260),
  ('22222222-2222-4222-8222-222222222209', 'Bosurhat Center', 'Companiganj', 'Noakhali', 22.874, 91.281, 480),
  ('22222222-2222-4222-8222-222222222210', 'Musapur Char', 'Companiganj', 'Noakhali', 22.796, 91.318, 380),
  ('22222222-2222-4222-8222-222222222211', 'Subarnachar Char Jubilee', 'Subarnachar', 'Noakhali', 22.705, 91.158, 520),
  ('22222222-2222-4222-8222-222222222212', 'Hatiya Tamaruddin', 'Hatiya', 'Noakhali', 22.392, 91.092, 640),
  ('22222222-2222-4222-8222-222222222213', 'Nijhum Dwip Ward 4', 'Hatiya', 'Noakhali', 22.062, 90.996, 420),
  ('22222222-2222-4222-8222-222222222214', 'Senbagh East', 'Senbagh', 'Noakhali', 22.986, 91.235, 300),
  ('22222222-2222-4222-8222-222222222215', 'Kabirhat South', 'Kabirhat', 'Noakhali', 22.815, 91.198, 340),
  ('22222222-2222-4222-8222-222222222216', 'Chowmuhani Hub', 'Begumganj', 'Noakhali', 22.948, 91.121, 550)
ON CONFLICT (id) DO UPDATE
SET name = EXCLUDED.name,
    upazila = EXCLUDED.upazila,
    district = EXCLUDED.district,
    lat = EXCLUDED.lat,
    lng = EXCLUDED.lng,
    affected_households = EXCLUDED.affected_households;

INSERT INTO public.deliveries (id, area_id, org_id, item_category, quantity, households_reached, delivery_date, status) VALUES
  ('33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111101', 'food', 180, 180, CURRENT_DATE - 2, 'delivered'),
  ('33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111103', 'water', 260, 130, CURRENT_DATE - 1, 'delivered'),
  ('33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222216', '11111111-1111-4111-8111-111111111104', 'food', 420, 420, CURRENT_DATE - 3, 'delivered'),
  ('33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111105', 'medicine', 500, 450, CURRENT_DATE - 1, 'delivered'),
  ('33333333-3333-4333-8333-333333333305', '22222222-2222-4222-8222-222222222209', '11111111-1111-4111-8111-111111111102', 'food', 360, 360, CURRENT_DATE - 2, 'delivered'),
  ('33333333-3333-4333-8333-333333333306', '22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111103', 'water', 200, 140, CURRENT_DATE - 2, 'delivered'),
  ('33333333-3333-4333-8333-333333333307', '22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', 'hygiene', 120, 120, CURRENT_DATE + 1, 'planned'),
  ('33333333-3333-4333-8333-333333333308', '22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111104', 'food', 150, 150, CURRENT_DATE - 1, 'delivered'),
  ('33333333-3333-4333-8333-333333333309', '22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111102', 'water', 180, 160, CURRENT_DATE + 1, 'planned'),
  ('33333333-3333-4333-8333-333333333310', '22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111101', 'shelter', 110, 110, CURRENT_DATE - 3, 'delivered'),
  ('33333333-3333-4333-8333-333333333311', '22222222-2222-4222-8222-222222222214', '11111111-1111-4111-8111-111111111105', 'medicine', 90, 90, CURRENT_DATE - 2, 'delivered'),
  ('33333333-3333-4333-8333-333333333312', '22222222-2222-4222-8222-222222222215', '11111111-1111-4111-8111-111111111102', 'clothing', 120, 120, CURRENT_DATE - 1, 'delivered'),
  ('33333333-3333-4333-8333-333333333313', '22222222-2222-4222-8222-222222222210', '11111111-1111-4111-8111-111111111101', 'food', 140, 140, CURRENT_DATE + 2, 'planned')
ON CONFLICT (id) DO UPDATE
SET area_id = EXCLUDED.area_id,
    org_id = EXCLUDED.org_id,
    item_category = EXCLUDED.item_category,
    quantity = EXCLUDED.quantity,
    households_reached = EXCLUDED.households_reached,
    delivery_date = EXCLUDED.delivery_date,
    status = EXCLUDED.status;

INSERT INTO public.exchange_posts (id, type, org_id, area_id, item_category, quantity, status, claimed_by_org_id) VALUES
  ('44444444-4444-4444-8444-444444444401', 'offer', '11111111-1111-4111-8111-111111111101', '22222222-2222-4222-8222-222222222201', 'water', 250, 'open', NULL),
  ('44444444-4444-4444-8444-444444444402', 'request', '11111111-1111-4111-8111-111111111102', '22222222-2222-4222-8222-222222222212', 'medicine', 180, 'open', NULL),
  ('44444444-4444-4444-8444-444444444403', 'offer', '11111111-1111-4111-8111-111111111104', '22222222-2222-4222-8222-222222222216', 'shelter', 75, 'claimed', '11111111-1111-4111-8111-111111111102'),
  ('44444444-4444-4444-8444-444444444404', 'request', '11111111-1111-4111-8111-111111111103', '22222222-2222-4222-8222-222222222208', 'hygiene', 120, 'open', NULL)
ON CONFLICT (id) DO UPDATE
SET type = EXCLUDED.type,
    org_id = EXCLUDED.org_id,
    area_id = EXCLUDED.area_id,
    item_category = EXCLUDED.item_category,
    quantity = EXCLUDED.quantity,
    status = EXCLUDED.status,
    claimed_by_org_id = EXCLUDED.claimed_by_org_id;
