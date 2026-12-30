import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireSessionRole } from "@/lib/auth/session";
import { markDeliveryAsDelivered } from "@/lib/services/deliveries";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_request: Request, context: RouteContext) {
  const auth = await requireSessionRole(["coordinator", "volunteer", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const result = await markDeliveryAsDelivered(id, auth.session);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  revalidatePath("/deliveries");
  revalidatePath("/dashboard");
  revalidatePath("/activity");
  revalidatePath("/admin/activity");
  revalidatePath("/map");
  revalidatePath("/");

  return NextResponse.json(result.data, { status: 200 });
}
