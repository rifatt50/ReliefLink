import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireSessionRole } from "@/lib/auth/session";
import {
  getAreasWithCoverage,
  getDeliveriesForSession,
  saveDelivery,
} from "@/lib/services/deliveries";

export async function GET() {
  const auth = await requireSessionRole(["coordinator", "volunteer", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const [areas, deliveries] = await Promise.all([
      getAreasWithCoverage(),
      getDeliveriesForSession(auth.session),
    ]);
    return NextResponse.json({ areas, deliveries }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed loading deliveries.",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireSessionRole(["coordinator", "volunteer", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const result = await saveDelivery(body, auth.session);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, fieldErrors: result.fieldErrors },
      { status: result.status },
    );
  }

  revalidatePath("/deliveries");
  revalidatePath("/dashboard");
  revalidatePath("/activity");
  revalidatePath("/admin/activity");
  revalidatePath("/map");
  revalidatePath("/");

  return NextResponse.json(result.data, { status: 201 });
}
