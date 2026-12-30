import { NextResponse } from "next/server";
import { requireSessionRole } from "@/lib/auth/session";

export interface GeocodeResultItem {
  id: string;
  areaHint: string;
  upazilaHint: string;
  districtHint: string;
  label: string;
  fullAddress: string;
  lat: number;
  lng: number;
}

interface NominatimAddress {
  village?: string;
  hamlet?: string;
  suburb?: string;
  town?: string;
  municipality?: string;
  city?: string;
  county?: string;
  city_district?: string;
  subdistrict?: string;
  state_district?: string;
  district?: string;
}

interface NominatimSearchRow {
  place_id: number | string;
  name?: string;
  display_name: string;
  lat: string;
  lon: string;
  address?: NominatimAddress;
}

function stripSuffix(value: string | undefined, pattern: RegExp): string {
  if (!value) return "";
  return value.trim().replace(pattern, "").trim();
}

function buildPlaceLabel(
  hints: string[],
  displayName: string,
): string {
  const seen = new Set<string>();
  const unique: string[] = [];

  for (const part of hints) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(trimmed);
    }
  }

  if (unique.length > 0) {
    return unique.join(", ");
  }

  return displayName
    .split(",")
    .slice(0, 2)
    .map((p) => p.trim())
    .filter(Boolean)
    .join(", ");
}

export async function GET(request: Request) {
  const auth = await requireSessionRole(["admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (query.length < 2 || query.length > 120) {
    return NextResponse.json(
      { error: "Enter between 2 and 120 characters to search a place." },
      { status: 400 },
    );
  }

  const nominatimUrl = new URL("https://nominatim.openstreetmap.org/search");
  nominatimUrl.searchParams.set("format", "jsonv2");
  nominatimUrl.searchParams.set("addressdetails", "1");
  nominatimUrl.searchParams.set("countrycodes", "bd");
  nominatimUrl.searchParams.set("limit", "5");
  nominatimUrl.searchParams.set("accept-language", "en");
  nominatimUrl.searchParams.set("q", query);

  try {
    const response = await fetch(nominatimUrl.toString(), {
      cache: "no-store",
      headers: {
        "User-Agent":
          "ReliefLink/1.0 (https://relieflink.app; humanitarian relief coordination)",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Map address lookup service returned an error." },
        { status: 502 },
      );
    }

    const rows = (await response.json()) as NominatimSearchRow[];
    const results: GeocodeResultItem[] = [];

    for (const row of rows) {
      const lat = Number(row.lat);
      const lng = Number(row.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        continue;
      }

      const address = row.address ?? {};
      const areaHint = (
        address.village ??
        address.hamlet ??
        address.suburb ??
        address.town ??
        address.municipality ??
        address.city ??
        row.name ??
        ""
      ).trim();

      const upazilaHint = stripSuffix(
        address.county ?? address.city_district ?? address.subdistrict,
        /\s+(Upazila|Subdistrict)$/i,
      );
      const districtHint = stripSuffix(
        address.state_district ?? address.district,
        /\s+(District|Zila)$/i,
      );

      results.push({
        id: String(row.place_id),
        areaHint,
        upazilaHint,
        districtHint,
        label: buildPlaceLabel(
          [areaHint, upazilaHint, districtHint],
          row.display_name,
        ),
        fullAddress: row.display_name,
        lat,
        lng,
      });
    }

    return NextResponse.json({ results });
  } catch (error) {
    const isTimeout =
      error instanceof DOMException && error.name === "TimeoutError";
    return NextResponse.json(
      {
        error: isTimeout
          ? "Map address lookup timed out. You can try again or enter coordinates manually."
          : "Unable to reach the map address lookup service right now.",
      },
      { status: isTimeout ? 504 : 502 },
    );
  }
}
