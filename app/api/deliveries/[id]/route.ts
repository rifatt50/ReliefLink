import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSessionRole } from "@/lib/auth/session";
import type { ItemCategory } from "@/lib/domain/types";
import { recordActivity } from "@/lib/services/activity";
import { unwrapSingle } from "@/lib/supabase/helpers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { adminDeliveryUpdateSchema } from "@/lib/validation/admin";
import { collectFieldErrors } from "@/lib/validation/helpers";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const uuidSchema = z.string().uuid("Invalid delivery ID.");

interface DeliveryAuditRow {
  org_id: string;
  item_category: ItemCategory;
  quantity: number;
  households_reached: number;
  areas:
    | { name: string; district: string }
    | { name: string; district: string }[]
    | null;
  organizations: { name: string } | { name: string }[] | null;
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireSessionRole(["admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = adminDeliveryUpdateSchema.safeParse(
    typeof body === "object" && body !== null ? { ...body, id } : { id },
  );
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid delivery input.",
        fieldErrors: collectFieldErrors(parsed.error),
      },
      { status: 400 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from("deliveries")
    .select(
      "org_id, item_category, quantity, households_reached, areas(name, district), organizations(name)",
    )
    .eq("id", id)
    .maybeSingle<DeliveryAuditRow>();

  const { data, error } = await supabase
    .from("deliveries")
    .update({
      item_category: parsed.data.itemCategory,
      quantity: parsed.data.quantity,
      households_reached: parsed.data.householdsReached,
      delivery_date: parsed.data.deliveryDate,
      status: parsed.data.status,
    })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  if (!data) {
    return NextResponse.json({ error: "Delivery not found." }, { status: 404 });
  }

  const area = existing ? unwrapSingle(existing.areas) : null;
  const org = existing ? unwrapSingle(existing.organizations) : null;
  await recordActivity({
    actor: auth.session,
    action: "delivery_updated",
    entityType: "delivery",
    entityId: id,
    orgId: existing?.org_id ?? null,
    orgName: org?.name ?? null,
    metadata: {
      areaName: area?.name,
      district: area?.district,
      itemCategory: parsed.data.itemCategory,
      quantity: parsed.data.quantity,
      householdsReached: parsed.data.householdsReached,
      status: parsed.data.status,
      deliveryDate: parsed.data.deliveryDate,
    },
  });

  revalidatePath("/");
  revalidatePath("/map");
  revalidatePath("/deliveries");
  revalidatePath("/activity");
  revalidatePath("/admin");
  revalidatePath("/admin/deliveries");
  revalidatePath("/admin/activity");

  return NextResponse.json({ ok: true, id }, { status: 200 });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireSessionRole(["admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid delivery ID." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from("deliveries")
    .select(
      "org_id, item_category, quantity, households_reached, areas(name, district), organizations(name)",
    )
    .eq("id", id)
    .maybeSingle<DeliveryAuditRow>();

  const { data, error } = await supabase
    .from("deliveries")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  if (!data) {
    return NextResponse.json({ error: "Delivery not found." }, { status: 404 });
  }

  const area = existing ? unwrapSingle(existing.areas) : null;
  const org = existing ? unwrapSingle(existing.organizations) : null;
  await recordActivity({
    actor: auth.session,
    action: "delivery_deleted",
    entityType: "delivery",
    entityId: id,
    orgId: existing?.org_id ?? null,
    orgName: org?.name ?? null,
    metadata: {
      areaName: area?.name,
      district: area?.district,
      itemCategory: existing?.item_category,
      quantity: existing?.quantity,
      householdsReached: existing?.households_reached,
    },
  });

  revalidatePath("/");
  revalidatePath("/map");
  revalidatePath("/deliveries");
  revalidatePath("/activity");
  revalidatePath("/admin");
  revalidatePath("/admin/deliveries");
  revalidatePath("/admin/activity");

  return NextResponse.json({ ok: true, id }, { status: 200 });
}
