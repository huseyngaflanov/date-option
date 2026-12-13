
import { describe, it, expect } from "vitest";

import { date, parseDate } from "../src";

describe("Timezone-aware parsing", () => {
    it("parses local time in Baku", () => {
        expect(
            date("2026-12-14T12:00:00", {
                timezone: "Asia/Baku"
            }).toISOString()
        ).toBe("2026-12-14T08:00:00.000Z");
    });

    it("parses date-only strings", () => {
        expect(
            date("2026-12-14", {
                timezone: "Asia/Baku"
            }).toISOString()
        ).toBe("2026-12-13T20:00:00.000Z");
    });

    it("preserves explicit UTC timestamps", () => {
        expect(
            date("2026-12-14T12:00:00Z", {
                timezone: "Asia/Baku"
            }).hour
        ).toBe(16);
    });

    it("preserves explicit offsets", () => {
        expect(
            date("2026-12-14T12:00:00+04:00", {
                timezone: "UTC"
            }).hour
        ).toBe(8);
    });

    it("preserves numeric timestamps", () => {
        expect(
            date(0, {
                timezone: "Asia/Baku"
            }).getTime()
        ).toBe(0);
    });

    it("preserves native Date timestamps", () => {
        const original = new Date();

        expect(
            date(original, {
                timezone: "Asia/Baku"
            }).getTime()
        ).toBe(original.getTime());
    });

    it("supports fractional seconds", () => {
        expect(
            date("2026-12-14T12:00:00.25", {
                timezone: "UTC"
            }).millisecond
        ).toBe(250);
    });

    it("rejects invalid calendar dates", () => {
        expect(() =>
            date("2026-02-30", {
                timezone: "UTC"
            })
        ).toThrow(RangeError);
    });

    it("rejects invalid hours", () => {
        expect(() =>
            date("2026-12-14T25:00:00", {
                timezone: "UTC"
            })
        ).toThrow(RangeError);
    });

    it("supports earlier ambiguous times", () => {
        expect(
            date("2026-11-01T01:30:00", {
                timezone: "America/New_York",
                disambiguation: "earlier"
            }).toISOString()
        ).toBe("2026-11-01T05:30:00.000Z");
    });

    it("supports later ambiguous times", () => {
        expect(
            date("2026-11-01T01:30:00", {
                timezone: "America/New_York",
                disambiguation: "later"
            }).toISOString()
        ).toBe("2026-11-01T06:30:00.000Z");
    });

    it("rejects ambiguous times", () => {
        expect(() =>
            date("2026-11-01T01:30:00", {
                timezone: "America/New_York",
                disambiguation: "reject"
            })
        ).toThrow(RangeError);
    });

    it("handles nonexistent local times", () => {
        expect(
            date("2026-03-08T02:30:00", {
                timezone: "America/New_York"
            }).format("HH:mm Z")
        ).toBe("03:30 -04:00");
    });

    it("rejects nonexistent local times", () => {
        expect(() =>
            date("2026-03-08T02:30:00", {
                timezone: "America/New_York",
                disambiguation: "reject"
            })
        ).toThrow(RangeError);
    });

    it("preserves native parsing by default", () => {
        const input = "2026-12-14";

        expect(date(input).getTime())
            .toBe(new Date(input).getTime());
    });

    it("supports standalone parsing", () => {
        expect(
            parseDate(
                "2026-12-14T12:00:00",
                "Asia/Baku"
            ).toISOString()
        ).toBe("2026-12-14T08:00:00.000Z");
    });
});
