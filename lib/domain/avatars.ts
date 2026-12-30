import { DEMO_ORG_IDS } from "@/lib/demo-seed";
import type { UserRole } from "@/lib/domain/types";

const USER_AVATAR_BY_EMAIL: Record<string, string> = {
  "admin@relieflink.demo": "/images/avatars/admin.jpg",
  "coord.a@relieflink.demo": "/images/avatars/coord-a.jpg",
  "coord.b@relieflink.demo": "/images/avatars/coord-b.jpg",
  "volunteer.a@relieflink.demo": "/images/avatars/volunteer-a.jpg",
};

const USER_AVATAR_BY_ROLE: Record<UserRole, string> = {
  admin: "/images/avatars/admin.jpg",
  coordinator: "/images/avatars/coord-a.jpg",
  volunteer: "/images/avatars/volunteer-a.jpg",
};

const ORG_LOGOS = [
  "/images/orgs/org-a.svg",
  "/images/orgs/org-b.svg",
  "/images/orgs/org-c.svg",
  "/images/orgs/org-d.svg",
  "/images/orgs/org-e.svg",
] as const;

const ORG_LOGO_BY_ID: Record<string, string> = {
  [DEMO_ORG_IDS.orgA]: "/images/orgs/org-a.svg",
  [DEMO_ORG_IDS.orgB]: "/images/orgs/org-b.svg",
  [DEMO_ORG_IDS.orgC]: "/images/orgs/org-c.svg",
  [DEMO_ORG_IDS.orgD]: "/images/orgs/org-d.svg",
  [DEMO_ORG_IDS.orgE]: "/images/orgs/org-e.svg",
};

/** Resolves a realistic portrait avatar URL for demo accounts and roles. */
export function getUserAvatarUrl(email: string, role: UserRole): string {
  const byEmail = USER_AVATAR_BY_EMAIL[email.trim().toLowerCase()];
  if (byEmail) return byEmail;
  return USER_AVATAR_BY_ROLE[role];
}

/** Resolves a crisp vector emblem logo URL for partner relief organizations. */
export function getOrganizationAvatarUrl(
  orgId: string,
  orgName = "",
): string {
  const exact = ORG_LOGO_BY_ID[orgId];
  if (exact) return exact;

  let hash = 0;
  const seed = orgId || orgName;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return ORG_LOGOS[hash % ORG_LOGOS.length]!;
}
