export const DEMO_ORG_IDS = {
  orgA: "11111111-1111-4111-8111-111111111101",
  orgB: "11111111-1111-4111-8111-111111111102",
  orgC: "11111111-1111-4111-8111-111111111103",
  orgD: "11111111-1111-4111-8111-111111111104",
  orgE: "11111111-1111-4111-8111-111111111105",
} as const;

export const DEMO_AREA_IDS = {
  fulgaziBazar: "22222222-2222-4222-8222-222222222201",
  parshuramSadar: "22222222-2222-4222-8222-222222222202",
  chhagalnaiyaTown: "22222222-2222-4222-8222-222222222203",
  feniSadarSouth: "22222222-2222-4222-8222-222222222204",
  sonagaziChar: "22222222-2222-4222-8222-222222222205",
  daganbhuiyan: "22222222-2222-4222-8222-222222222206",
  munshirhat: "22222222-2222-4222-8222-222222222207",
  boxMahmud: "22222222-2222-4222-8222-222222222208",
  companiganjBosurhat: "22222222-2222-4222-8222-222222222209",
  musapurChar: "22222222-2222-4222-8222-222222222210",
  subarnacharChar: "22222222-2222-4222-8222-222222222211",
  hatiyaTamaruddin: "22222222-2222-4222-8222-222222222212",
  nijhumDwip: "22222222-2222-4222-8222-222222222213",
  senbaghEast: "22222222-2222-4222-8222-222222222214",
  kabirhat: "22222222-2222-4222-8222-222222222215",
  begumganjChowmuhani: "22222222-2222-4222-8222-222222222216",
} as const;

export interface DemoUserSeed {
  key: "admin" | "coordA" | "coordB" | "volunteerA";
  email: string;
  password: string;
  fullName: string;
  role: "admin" | "coordinator" | "volunteer";
  orgId: string | null;
  orgLabel: string;
}

export const DEMO_ACCOUNTS: DemoUserSeed[] = [
  {
    key: "admin",
    email: "admin@relieflink.demo",
    password: "ReliefAdmin#2026",
    fullName: "Nadia Rahman (District Coordinator)",
    role: "admin",
    orgId: null,
    orgLabel: "Platform Admin",
  },
  {
    key: "coordA",
    email: "coord.a@relieflink.demo",
    password: "ReliefCoordA#2026",
    fullName: "Tariqul Islam",
    role: "coordinator",
    orgId: DEMO_ORG_IDS.orgA,
    orgLabel: "Feni Youth Relief Network (Org A)",
  },
  {
    key: "coordB",
    email: "coord.b@relieflink.demo",
    password: "ReliefCoordB#2026",
    fullName: "Farhana Akter",
    role: "coordinator",
    orgId: DEMO_ORG_IDS.orgB,
    orgLabel: "Noakhali Volunteer Collective (Org B)",
  },
  {
    key: "volunteerA",
    email: "volunteer.a@relieflink.demo",
    password: "ReliefVolA#2026",
    fullName: "Mahmud Hasan",
    role: "volunteer",
    orgId: DEMO_ORG_IDS.orgA,
    orgLabel: "Feni Youth Relief Network (Org A)",
  },
];

export const SEED_ORGANIZATIONS = [
  { id: DEMO_ORG_IDS.orgA, name: "Feni Youth Relief Network", type: "Volunteer Group" },
  { id: DEMO_ORG_IDS.orgB, name: "Noakhali Volunteer Collective", type: "Volunteer Group" },
  { id: DEMO_ORG_IDS.orgC, name: "SEU Student Aid Society", type: "Student Club" },
  { id: DEMO_ORG_IDS.orgD, name: "Coastal Care Bangladesh", type: "NGO" },
  { id: DEMO_ORG_IDS.orgE, name: "Delta Medical & Water Trust", type: "NGO" },
];

export const SEED_AREAS = [
  { id: DEMO_AREA_IDS.fulgaziBazar, name: "Fulgazi Bazar", upazila: "Fulgazi", district: "Feni", lat: 23.138, lng: 91.425, affected_households: 400 },
  { id: DEMO_AREA_IDS.parshuramSadar, name: "Parshuram Sadar", upazila: "Parshuram", district: "Feni", lat: 23.214, lng: 91.445, affected_households: 500 },
  { id: DEMO_AREA_IDS.chhagalnaiyaTown, name: "Chhagalnaiya Highway", upazila: "Chhagalnaiya", district: "Feni", lat: 23.035, lng: 91.515, affected_households: 350 },
  { id: DEMO_AREA_IDS.feniSadarSouth, name: "Feni Sadar South", upazila: "Feni Sadar", district: "Feni", lat: 22.995, lng: 91.398, affected_households: 600 },
  { id: DEMO_AREA_IDS.sonagaziChar, name: "Sonagazi Char Darbesh", upazila: "Sonagazi", district: "Feni", lat: 22.842, lng: 91.388, affected_households: 450 },
  { id: DEMO_AREA_IDS.daganbhuiyan, name: "Daganbhuiyan East", upazila: "Daganbhuiyan", district: "Feni", lat: 22.936, lng: 91.298, affected_households: 320 },
  { id: DEMO_AREA_IDS.munshirhat, name: "Munshirhat Union", upazila: "Fulgazi", district: "Feni", lat: 23.112, lng: 91.395, affected_households: 280 },
  { id: DEMO_AREA_IDS.boxMahmud, name: "Box Mahmud Interior", upazila: "Parshuram", district: "Feni", lat: 23.182, lng: 91.472, affected_households: 260 },
  { id: DEMO_AREA_IDS.companiganjBosurhat, name: "Bosurhat Center", upazila: "Companiganj", district: "Noakhali", lat: 22.874, lng: 91.281, affected_households: 480 },
  { id: DEMO_AREA_IDS.musapurChar, name: "Musapur Char", upazila: "Companiganj", district: "Noakhali", lat: 22.796, lng: 91.318, affected_households: 380 },
  { id: DEMO_AREA_IDS.subarnacharChar, name: "Subarnachar Char Jubilee", upazila: "Subarnachar", district: "Noakhali", lat: 22.705, lng: 91.158, affected_households: 520 },
  { id: DEMO_AREA_IDS.hatiyaTamaruddin, name: "Hatiya Tamaruddin", upazila: "Hatiya", district: "Noakhali", lat: 22.392, lng: 91.092, affected_households: 640 },
  { id: DEMO_AREA_IDS.nijhumDwip, name: "Nijhum Dwip Ward 4", upazila: "Hatiya", district: "Noakhali", lat: 22.062, lng: 90.996, affected_households: 420 },
  { id: DEMO_AREA_IDS.senbaghEast, name: "Senbagh East", upazila: "Senbagh", district: "Noakhali", lat: 22.986, lng: 91.235, affected_households: 300 },
  { id: DEMO_AREA_IDS.kabirhat, name: "Kabirhat South", upazila: "Kabirhat", district: "Noakhali", lat: 22.815, lng: 91.198, affected_households: 340 },
  { id: DEMO_AREA_IDS.begumganjChowmuhani, name: "Chowmuhani Hub", upazila: "Begumganj", district: "Noakhali", lat: 22.948, lng: 91.121, affected_households: 550 },
];

export function buildSeedDeliveries(referenceDate = new Date()) {
  const isoDay = (offsetDays: number) => {
    const d = new Date(referenceDate);
    d.setUTCDate(d.getUTCDate() + offsetDays);
    return d.toISOString().slice(0, 10);
  };

  return [
    // Covered (>=70%): Chhagalnaiya Highway (310 / 350 = 89%)
    { id: "33333333-3333-4333-8333-333333333301", area_id: DEMO_AREA_IDS.chhagalnaiyaTown, org_id: DEMO_ORG_IDS.orgA, item_category: "food", quantity: 180, households_reached: 180, delivery_date: isoDay(-2), status: "delivered" },
    { id: "33333333-3333-4333-8333-333333333302", area_id: DEMO_AREA_IDS.chhagalnaiyaTown, org_id: DEMO_ORG_IDS.orgC, item_category: "water", quantity: 260, households_reached: 130, delivery_date: isoDay(-1), status: "delivered" },
    // Covered (>=70%): Chowmuhani Hub (420 / 550 = 76%)
    { id: "33333333-3333-4333-8333-333333333303", area_id: DEMO_AREA_IDS.begumganjChowmuhani, org_id: DEMO_ORG_IDS.orgD, item_category: "food", quantity: 420, households_reached: 420, delivery_date: isoDay(-3), status: "delivered" },
    // Covered (>=70%): Feni Sadar South (450 / 600 = 75%)
    { id: "33333333-3333-4333-8333-333333333304", area_id: DEMO_AREA_IDS.feniSadarSouth, org_id: DEMO_ORG_IDS.orgE, item_category: "medicine", quantity: 500, households_reached: 450, delivery_date: isoDay(-1), status: "delivered" },
    // Covered (>=70%): Bosurhat Center (360 / 480 = 75%)
    { id: "33333333-3333-4333-8333-333333333305", area_id: DEMO_AREA_IDS.companiganjBosurhat, org_id: DEMO_ORG_IDS.orgB, item_category: "food", quantity: 360, households_reached: 360, delivery_date: isoDay(-2), status: "delivered" },

    // Partial (1-69%): Fulgazi Bazar (140 / 400 = 35%) + Planned by Org A (for Mark Delivered & Org B conflict warning)
    { id: "33333333-3333-4333-8333-333333333306", area_id: DEMO_AREA_IDS.fulgaziBazar, org_id: DEMO_ORG_IDS.orgC, item_category: "water", quantity: 200, households_reached: 140, delivery_date: isoDay(-2), status: "delivered" },
    { id: "33333333-3333-4333-8333-333333333307", area_id: DEMO_AREA_IDS.fulgaziBazar, org_id: DEMO_ORG_IDS.orgA, item_category: "hygiene", quantity: 120, households_reached: 120, delivery_date: isoDay(1), status: "planned" },

    // Partial (1-69%): Parshuram Sadar (150 / 500 = 30%) + Planned by Org B (triggers conflict when Org A plans here)
    { id: "33333333-3333-4333-8333-333333333308", area_id: DEMO_AREA_IDS.parshuramSadar, org_id: DEMO_ORG_IDS.orgD, item_category: "food", quantity: 150, households_reached: 150, delivery_date: isoDay(-1), status: "delivered" },
    { id: "33333333-3333-4333-8333-333333333309", area_id: DEMO_AREA_IDS.parshuramSadar, org_id: DEMO_ORG_IDS.orgB, item_category: "water", quantity: 180, households_reached: 160, delivery_date: isoDay(1), status: "planned" },

    // Partial (1-69%): Daganbhuiyan East (110 / 320 = 34%), Senbagh East (90 / 300 = 30%), Kabirhat South (120 / 340 = 35%)
    { id: "33333333-3333-4333-8333-333333333310", area_id: DEMO_AREA_IDS.daganbhuiyan, org_id: DEMO_ORG_IDS.orgA, item_category: "shelter", quantity: 110, households_reached: 110, delivery_date: isoDay(-3), status: "delivered" },
    { id: "33333333-3333-4333-8333-333333333311", area_id: DEMO_AREA_IDS.senbaghEast, org_id: DEMO_ORG_IDS.orgE, item_category: "medicine", quantity: 90, households_reached: 90, delivery_date: isoDay(-2), status: "delivered" },
    { id: "33333333-3333-4333-8333-333333333312", area_id: DEMO_AREA_IDS.kabirhat, org_id: DEMO_ORG_IDS.orgB, item_category: "clothing", quantity: 120, households_reached: 120, delivery_date: isoDay(-1), status: "delivered" },

    // Uncovered (0%): Sonagazi Char, Munshirhat, Box Mahmud, Musapur Char, Subarnachar, Hatiya Tamaruddin, Nijhum Dwip
    // One planned by Org A on Musapur Char so Org A can test Mark Delivered without affecting Parshuram conflict
    { id: "33333333-3333-4333-8333-333333333313", area_id: DEMO_AREA_IDS.musapurChar, org_id: DEMO_ORG_IDS.orgA, item_category: "food", quantity: 140, households_reached: 140, delivery_date: isoDay(2), status: "planned" },
  ] as const;
}

export const SEED_EXCHANGE_POSTS = [
  { id: "44444444-4444-4444-8444-444444444401", type: "offer", org_id: DEMO_ORG_IDS.orgA, area_id: DEMO_AREA_IDS.fulgaziBazar, item_category: "water", quantity: 250, status: "open", claimed_by_org_id: null },
  { id: "44444444-4444-4444-8444-444444444402", type: "request", org_id: DEMO_ORG_IDS.orgB, area_id: DEMO_AREA_IDS.hatiyaTamaruddin, item_category: "medicine", quantity: 180, status: "open", claimed_by_org_id: null },
  { id: "44444444-4444-4444-8444-444444444403", type: "offer", org_id: DEMO_ORG_IDS.orgD, area_id: DEMO_AREA_IDS.begumganjChowmuhani, item_category: "shelter", quantity: 75, status: "claimed", claimed_by_org_id: DEMO_ORG_IDS.orgB },
  { id: "44444444-4444-4444-8444-444444444404", type: "request", org_id: DEMO_ORG_IDS.orgC, area_id: DEMO_AREA_IDS.boxMahmud, item_category: "hygiene", quantity: 120, status: "open", claimed_by_org_id: null },
] as const;
