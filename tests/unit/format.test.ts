import { describe, expect, it } from "vitest";
import { formatBdDate } from "@/lib/domain/format";

describe("Bangladesh DD/MM/YYYY date formatter", () => {
  it("formats YYYY-MM-DD strings without timezone drift in EN and BN", () => {
    expect(formatBdDate("2026-12-31", "en")).toBe("31/12/2026");
    expect(formatBdDate("2026-01-05", "en")).toBe("05/01/2026");
    expect(formatBdDate("2026-12-31", "bn")).toBe("৩১/১২/২০২৬");
    expect(formatBdDate("2026-01-05", "bn")).toBe("০৫/০১/২০২৬");
  });

  it("shifts full UTC ISO timestamps to Asia/Dhaka (UTC+6)", () => {
    // 19:08 UTC on Dec 30 = 01:08 AM BST on Dec 31
    expect(formatBdDate("2026-12-30T19:08:00.000Z", "en")).toBe("31/12/2026");
    expect(formatBdDate("2026-12-30T19:08:00.000Z", "bn")).toBe("৩১/১২/২০২৬");

    const dateObj = new Date("2026-08-22T18:30:00.000Z"); // 00:30 AM BST Aug 23
    expect(formatBdDate(dateObj, "en")).toBe("23/08/2026");
  });

  it("handles null, undefined, empty, and invalid values safely", () => {
    expect(formatBdDate(null, "en")).toBe("");
    expect(formatBdDate(undefined, "en")).toBe("");
    expect(formatBdDate("", "en")).toBe("");
    expect(formatBdDate("invalid-date", "en")).toBe("invalid-date");
    expect(formatBdDate(new Date("invalid"), "en")).toBe("");
  });
});
