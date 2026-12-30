"use server";

import { revalidatePath } from "next/cache";
import { requireSessionRole } from "@/lib/auth/session";
import {
  checkDeliveryConflictsForArea,
  markDeliveryAsDelivered,
  saveDelivery,
} from "@/lib/services/deliveries";

export async function checkConflictsAction(areaId: string) {
  const auth = await requireSessionRole(["coordinator", "volunteer", "admin"]);
  if (!auth.ok) {
    return { ok: false as const, error: auth.error };
  }
  return checkDeliveryConflictsForArea(areaId, auth.session);
}

export async function createDeliveryAction(input: unknown) {
  const auth = await requireSessionRole(["coordinator", "volunteer", "admin"]);
  if (!auth.ok) {
    return { ok: false as const, error: auth.error };
  }

  const result = await saveDelivery(input, auth.session);
  if (result.ok) {
    revalidatePath("/deliveries");
    revalidatePath("/dashboard");
    revalidatePath("/activity");
    revalidatePath("/admin/activity");
    revalidatePath("/map");
    revalidatePath("/");
  }
  return result;
}

export async function markDeliveredAction(deliveryId: string) {
  const auth = await requireSessionRole(["coordinator", "volunteer", "admin"]);
  if (!auth.ok) {
    return { ok: false as const, error: auth.error };
  }

  const result = await markDeliveryAsDelivered(deliveryId, auth.session);
  if (result.ok) {
    revalidatePath("/deliveries");
    revalidatePath("/dashboard");
    revalidatePath("/activity");
    revalidatePath("/admin/activity");
    revalidatePath("/map");
    revalidatePath("/");
  }
  return result;
}
