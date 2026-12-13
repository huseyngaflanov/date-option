
import { describe, it, expect } from "vitest";

import {
    date,
    DateOption,
    range
} from "../src";

describe("Legacy API compatibility", () => {
    const input = new Date(
        2026, 11, 14, 9, 5, 3, 250
    );

    const d = new DateOption(input);

    it("preserves native getter semantics", () => {
        expect(d.getFullYear()).toBe(2026);
        expect(d.getMonth()).toBe(11);
        expect(d.getDay()).toBe(input.getDay());
        expect(d.getHours()).toBe(9);
        expect(d.getMinutes()).toBe(5);
        expect(d.getSeconds()).toBe(3);
        expect(d.getMilliseconds()).toBe(250);
    });

    it("preserves military time formatting", () => {
        expect(d.getMilitaryTime()).toBe("09:05");
    });

    it("fixes the original day-of-month bug", () => {
        expect(d.getDayMonthYearFormat())
            .toBe("14 December 2026");
    });

    it("distinguishes native and human month getters", () => {
        expect(d.getMonth()).toBe(11);
        expect(d.month).toBe(12);
    });
});

describe("Immutability", () => {
    const timestamp = 1797206400000;

    it("does not retain a mutable input Date", () => {
        const input = new Date(timestamp);
        const d = date(input);

        input.setTime(0);

        expect(d.getTime()).toBe(timestamp);
    });

    it("returns an independent native Date", () => {
        const d = date(timestamp);
        const native = d.toDate();

        native.setTime(0);

        expect(d.getTime()).toBe(timestamp);
    });

    it("does not mutate during calendar arithmetic", () => {
        const d = date(timestamp);

        d.add({ days: 10 });
        d.subtract({ months: 2 });
        d.set({ year: 2030 });

        expect(d.getTime()).toBe(timestamp);
    });

    it("does not mutate during timezone conversion", () => {
        const d = date(timestamp).utc();

        d.tz("Asia/Baku");

        expect(d.getTimezone()).toBe("UTC");
        expect(d.hour).toBe(0);
    });

    it("preserves cached components", () => {
        const d = date(timestamp).utc();

        expect(d.hour).toBe(0);

        const other = d.add({ hours: 5 });

        expect(other.hour).toBe(5);
        expect(d.hour).toBe(0);
    });
});

describe("Calendar edge cases", () => {
    it("handles Gregorian century leap years", () => {
        expect(date("1900-02-01").isLeapYear())
            .toBe(false);

        expect(date("2000-02-01").isLeapYear())
            .toBe(true);

        expect(date("2100-02-01").isLeapYear())
            .toBe(false);
    });

    it("handles leap day year addition", () => {
        const d = date("2024-02-29", {
            timezone: "UTC"
        });

        expect(
            d.add({ years: 1 }).format("YYYY-MM-DD")
        ).toBe("2025-02-28");
    });

    it("handles year zero", () => {
        const d = date("0000-01-01", {
            timezone: "UTC"
        });

        expect(d.year).toBe(0);
    });

    it("handles dates before Unix epoch", () => {
        expect(date(-1).toISOString())
            .toBe("1969-12-31T23:59:59.999Z");
    });

    it("handles ISO week-year rollover", () => {
        const d = date("2021-01-01", {
            timezone: "UTC"
        });

        expect(d.weekOfYear()).toBe(53);
        expect(d.weekYear()).toBe(2020);
    });
});

describe("Unusual timezone transitions", () => {
    it("handles 30-minute DST transitions", () => {
        const d = date("2026-10-03T12:00:00", {
            timezone: "Australia/Lord_Howe"
        });

        expect(
            d.add({ days: 1 })
                .diff(d, "hour", { fractional: true })
        ).toBe(23.5);
    });

    it("handles skipped calendar dates", () => {
        const d = date("2011-12-30T12:00:00", {
            timezone: "Pacific/Apia"
        });

        expect(d.format("YYYY-MM-DD HH:mm"))
            .toBe("2011-12-31 12:00");
    });

    it("preserves the later repeated instant", () => {
        const d = date("2026-11-01T01:30:00", {
            timezone: "America/New_York",
            disambiguation: "later"
        });

        expect(d.add({}).getTime())
            .toBe(d.getTime());

        expect(d.set({}).getTime())
            .toBe(d.getTime());
    });
});

describe("Input validation", () => {
    it("rejects invalid numeric timestamps", () => {
        expect(() => date(NaN)).toThrow(RangeError);
        expect(() => date(Infinity)).toThrow(RangeError);
    });

    it("rejects invalid native dates", () => {
        expect(() => date(new Date(NaN)))
            .toThrow(RangeError);
    });

    it("rejects fractional calendar arithmetic", () => {
        expect(() => date().add({ months: 0.5 }))
            .toThrow(RangeError);
    });

    it("rejects invalid explicit days", () => {
        const d = date("2026-02-01", {
            timezone: "UTC"
        });

        expect(() => d.set({ day: 30 }))
            .toThrow(RangeError);
    });

    it("rejects reversed ranges", () => {
        expect(() => range(
            "2026-12-31",
            "2026-01-01"
        )).toThrow(RangeError);
    });
});

describe("Serialization", () => {
    it("serializes as an ISO timestamp", () => {
        const d = date(0).tz("Asia/Baku");

        expect(JSON.stringify(d))
            .toBe('"1970-01-01T00:00:00.000Z"');
    });

    it("supports numeric coercion", () => {
        expect(Number(date(123456789)))
            .toBe(123456789);
    });

    it("preserves timestamps across timezone chains", () => {
        const d = date(1797206400000);

        expect(
            d.utc()
                .tz("Asia/Baku")
                .tz("America/New_York")
                .tz("Asia/Tokyo")
                .utc()
                .getTime()
        ).toBe(d.getTime());
    });
});
