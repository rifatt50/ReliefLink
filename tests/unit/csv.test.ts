import { describe, expect, it } from "vitest";
import type { ActivityLogItem } from "@/lib/domain/activity";
import {
  buildActivityCsv,
  buildCsv,
  buildDeliveriesCsv,
  escapeCsvCell,
} from "@/lib/domain/csv";
import type { DeliveryListItem } from "@/lib/domain/types";

describe("CSV export builder and safety (L2)", () => {
  it("escapes quotes, commas, newlines, and neutralizes formula injection", () => {
    expect(escapeCsvCell(null)).toBe("");
    expect(escapeCsvCell(undefined)).toBe("");
    expect(escapeCsvCell(42)).toBe("42");
    expect(escapeCsvCell(-12)).toBe("-12");
    expect(escapeCsvCell("Fulgazi, Feni")).toBe('"Fulgazi, Feni"');
    expect(escapeCsvCell('Said "Urgent"')).toBe('"Said ""Urgent"""');
    expect(escapeCsvCell("Line 1\nLine 2")).toBe('"Line 1\nLine 2"');

    expect(escapeCsvCell("=SUM(A1:A2)")).toBe("'=SUM(A1:A2)");
    expect(escapeCsvCell("+cmd|'/C calc'!A0")).toBe("'+cmd|'/C calc'!A0");
    expect(escapeCsvCell("-1+1")).toBe("'-1+1");
    expect(escapeCsvCell("@HYPERLINK")).toBe("'@HYPERLINK");
    expect(escapeCsvCell("\tcmd")).toBe("'\tcmd");
  });

  it("prepends UTF-8 BOM and joins lines cleanly with CRLF", () => {
    const csv = buildCsv(["Union", "Households"], [["ফুলগাজী", 120]]);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv.slice(1)).toBe("Union,Households\r\nফুলগাজী,120");
  });

  it("exports deliveries CSV in both English and Bangla", () => {
    const sample: DeliveryListItem[] = [
      {
        id: "del-1",
        areaId: "area-1",
        areaName: "Parshuram Sadar",
        district: "Feni",
        orgId: "org-a",
        orgName: "Feni Youth Relief Network",
        itemCategory: "food",
        quantity: 200,
        householdsReached: 150,
        deliveryDate: "2026-12-30",
        status: "delivered",
        createdAt: "2026-12-30T10:00:00.000Z",
      },
    ];

    const enCsv = buildDeliveriesCsv(sample, "en");
    expect(enCsv).toContain(
      "Area,District,Organization,Item Category,Quantity,Households Reached,Delivery Date,Status,Logged At",
    );
    expect(enCsv).toContain(
      "Parshuram Sadar,Feni,Feni Youth Relief Network,Food Packs,200,150,30/12/2026,Delivered,30/12/2026",
    );

    const bnCsv = buildDeliveriesCsv(sample, "bn");
    expect(bnCsv).toContain("এলাকা,জেলা,সংস্থা,সামগ্রীর ধরন");
    expect(bnCsv).toContain("খাদ্য সামগ্রী");
    expect(bnCsv).toContain("৩০/১২/২০২৬");
    expect(bnCsv).toContain("ডেলিভার্ড");
  });

  it("exports narrated activity CSV in English and Bangla", () => {
    const logs: ActivityLogItem[] = [
      {
        id: "log-1",
        actorId: "u-1",
        actorName: "Tariqul Islam",
        actorEmail: "coord.a@relieflink.demo",
        actorRole: "coordinator",
        orgId: "org-a",
        orgName: "Feni Youth Relief Network",
        action: "delivery_created",
        entityType: "delivery",
        entityId: "del-1",
        metadata: {
          areaName: "Musapur Char",
          district: "Noakhali",
          itemCategory: "water",
          quantity: 140,
          householdsReached: 120,
          status: "planned",
        },
        createdAt: "2026-12-30T12:30:00.000Z",
      },
    ];

    const enCsv = buildActivityCsv(logs, "en");
    expect(enCsv).toContain("Timestamp,Organization,Actor,Role,Operation,Entity,Summary");
    expect(enCsv).toContain("Tariqul Islam");
    expect(enCsv).toContain("Musapur Char");

    const bnCsv = buildActivityCsv(logs, "bn");
    expect(bnCsv).toContain("সময়,সংস্থা,সদস্য,ভূমিকা,কার্যক্রম,তথ্যসূত্র,বিবরণ");
    expect(bnCsv).toContain("Tariqul Islam");
  });
});
