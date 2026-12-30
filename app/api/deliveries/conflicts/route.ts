import { NextResponse } from "next/server";
import { requireSessionRole } from "@/lib/auth/session";
import { checkDeliveryConflictsForArea } from "@/lib/services/deliveries";
import { checkConflictsSchema } from "@/lib/validation/delivery";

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

  const parsed = checkConflictsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid area ID." },
      { status: 400 },
    );
  }

  const result = await checkDeliveryConflictsForArea(
    parsed.data.areaId,
    auth.session,
  );
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json(result.data, { status: 200 });
}
