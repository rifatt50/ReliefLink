"use server";

import { revalidatePath } from "next/cache";
import { requireSessionRole } from "@/lib/auth/session";
import {
  claimExchangePost,
  createExchangePost,
  fulfillExchangePost,
} from "@/lib/services/exchange";

export async function createExchangePostAction(input: unknown) {
  const auth = await requireSessionRole(["coordinator", "admin"]);
  if (!auth.ok) {
    return { ok: false as const, error: auth.error };
  }

  const result = await createExchangePost(input, auth.session);
  if (result.ok) {
    revalidatePath("/exchange");
    revalidatePath("/admin/exchange");
    revalidatePath("/dashboard");
    revalidatePath("/activity");
    revalidatePath("/admin/activity");
  }
  return result;
}

export async function claimExchangePostAction(postId: string) {
  const auth = await requireSessionRole(["coordinator", "admin"]);
  if (!auth.ok) {
    return { ok: false as const, error: auth.error };
  }

  const result = await claimExchangePost(postId, auth.session);
  if (result.ok) {
    revalidatePath("/exchange");
    revalidatePath("/admin/exchange");
    revalidatePath("/dashboard");
    revalidatePath("/activity");
    revalidatePath("/admin/activity");
  }
  return result;
}

export async function fulfillExchangePostAction(postId: string) {
  const auth = await requireSessionRole(["coordinator", "admin"]);
  if (!auth.ok) {
    return { ok: false as const, error: auth.error };
  }

  const result = await fulfillExchangePost(postId, auth.session);
  if (result.ok) {
    revalidatePath("/exchange");
    revalidatePath("/admin/exchange");
    revalidatePath("/dashboard");
    revalidatePath("/activity");
    revalidatePath("/admin/activity");
  }
  return result;
}
