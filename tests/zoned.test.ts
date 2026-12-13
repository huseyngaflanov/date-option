import {
    describe,
    it,
    expect
} from "vitest";

import { date, range } from "../src";

describe("Timezone-aware arithmetic", () => {
    const zone = "America/New_York";

    const spring = date(
        "2026-03-07T17:00:00Z"
    ).tz(zone);

    const autumn = date(
        "2026-10-31T16:00:00Z"
    ).tz(zone);

    it("preserves local time across spring DST", () => {
        const next = spring.add({ days: 1 });

        expect(next.format("HH:mm Z"))
            .toBe("12:00 -04:00");
    });

    it("handles a 23-hour calendar day", () => {
        expect(
            spring.add({ days: 1 })
                .diff(spring, "hour")
        ).toBe(23);
    });

    it("preserves elapsed hours", () => {
        expect(
            spring.add({ hours: 24 })
                .format("HH:mm Z")
        ).toBe("13:00 -04:00");
    });

    it("handles a 25-hour calendar day", () => {
        expect(
            autumn.add({ days: 1 })
                .diff(autumn, "hour")
        ).toBe(25);
    });

    it("subtracts calendar days across DST", () => {
        expect(
            spring.add({ days: 1 })
                .subtract({ days: 1 })
                .getTime()
        ).toBe(spring.getTime());
    });

    it("preserves the timezone", () => {
        expect(
            spring.add({ days: 1 })
                .getTimezone()
        ).toBe(zone);
    });

    it("clamps month arithmetic", () => {
        const d = date(
            "2026-01-31T17:00:00Z"
        ).tz(zone);

        expect(
            d.add({ months: 1 })
                .format("YYYY-MM-DD HH:mm")
        ).toBe("2026-02-28 12:00");
    });

    it("sets local calendar components", () => {
        expect(
            spring.set({ hour: 9 })
                .format("HH:mm")
        ).toBe("09:00");
    });

    it("rejects invalid calendar components", () => {
        expect(
            () => spring.set({ hour: 24 })
        ).toThrow(RangeError);
    });

    it("shifts nonexistent times forward", () => {
        const d = spring.set({
            day: 8,
            hour: 2,
            minute: 30
        });

        expect(d.format("HH:mm Z"))
            .toBe("03:30 -04:00");
    });

    it("supports earlier disambiguation", () => {
        const d = spring.set(
            {
                day: 8,
                hour: 2,
                minute: 30
            },
            { disambiguation: "earlier" }
        );

        expect(d.format("HH:mm Z"))
            .toBe("01:30 -05:00");
    });

    it("rejects nonexistent times", () => {
        expect(() => spring.set(
            {
                day: 8,
                hour: 2,
                minute: 30
            },
            { disambiguation: "reject" }
        )).toThrow(RangeError);
    });

    it("handles repeated times", () => {
        const d = autumn.set(
            {
                month: 11,
                day: 1,
                hour: 1,
                minute: 30
            }
        );

        expect(d.format("HH:mm Z"))
            .toBe("01:30 -04:00");
    });

    it("selects the later repeated time", () => {
        const d = autumn.set(
            {
                month: 11,
                day: 1,
                hour: 1,
                minute: 30
            },
            { disambiguation: "later" }
        );

        expect(d.format("HH:mm Z"))
            .toBe("01:30 -05:00");
    });

    it("preserves repeated times with zero addition", () => {
        const d = date(
            "2026-11-01T06:30:00Z"
        ).tz(zone);

        expect(d.add({ days: 0 }).getTime())
            .toBe(d.getTime());
    });
});

describe("Zoned calendar operations", () => {
    const d = date(
        "2026-12-14T00:00:00Z"
    ).tz("America/New_York");

    it("finds the local start of day", () => {
        expect(
            d.startOf("day").toISOString()
        ).toBe("2026-12-13T05:00:00.000Z");
    });

    it("finds the local end of day", () => {
        expect(
            d.endOf("day").toISOString()
        ).toBe("2026-12-14T04:59:59.999Z");
    });

    it("finds the start of the month", () => {
        expect(
            d.startOf("month").toISOString()
        ).toBe("2026-12-01T05:00:00.000Z");
    });

    it("compares dates in the selected timezone", () => {
        expect(
            d.isSame(
                "2026-12-13T12:00:00Z",
                "day"
            )
        ).toBe(true);
    });

    it("recognizes local weekends", () => {
        expect(d.isWeekend()).toBe(true);
    });

    it("calculates local day of year", () => {
        expect(d.dayOfYear()).toBe(347);
    });

    it("calculates local ISO weeks", () => {
        expect(d.weekOfYear()).toBe(50);
    });

    it("handles the end of a DST transition day", () => {
        const spring = date(
            "2026-03-08T12:00:00Z"
        ).tz("America/New_York");

        expect(
            spring.endOf("day").toISOString()
        ).toBe("2026-03-09T03:59:59.999Z");
    });

    it("supports zoned range iteration", () => {
        const start = date(
            "2026-03-07T17:00:00Z"
        ).tz("America/New_York");

        const end = start.add({ days: 2 });

        expect(
            range(start, end)
                .toArray()
                .map(d => d.format("HH:mm Z"))
        ).toEqual([
            "12:00 -05:00",
            "12:00 -04:00",
            "12:00 -04:00"
        ]);
    });
});
