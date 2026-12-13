import {
    describe,
    it,
    expect,
    vi,
    afterEach
} from "vitest";

import {
    date,
    compareDates,
    isBetweenDates
} from "../src";

describe("Date comparison", () => {
    const a = date(new Date(2026, 11, 13, 10));
    const b = date(new Date(2026, 11, 13, 18));

    afterEach(() => {
        vi.useRealTimers();
    });

    it("compares earlier dates", () => {
        expect(a.compare(b)).toBe(-1);
    });

    it("compares later dates", () => {
        expect(b.compare(a)).toBe(1);
    });

    it("compares equal dates", () => {
        expect(a.compare(a.clone())).toBe(0);
    });

    it("checks whether a date is before another", () => {
        expect(a.isBefore(b)).toBe(true);
        expect(b.isBefore(a)).toBe(false);
    });

    it("checks whether a date is after another", () => {
        expect(b.isAfter(a)).toBe(true);
    });

    it("compares exact timestamps", () => {
        expect(a.isSame(b)).toBe(false);
        expect(a.isSame(a.clone())).toBe(true);
    });

    it("compares calendar days", () => {
        expect(a.isSame(b, "day")).toBe(true);
        expect(a.isBefore(b, "day")).toBe(false);
    });

    it("compares calendar months", () => {
        expect(
            a.isSame(a.add({ days: 5 }), "month")
        ).toBe(true);
    });

    it("compares calendar years", () => {
        expect(
            a.isSame(
                a.subtract({ months: 3 }),
                "year"
            )
        ).toBe(true);
    });

    it("compares Monday-based weeks", () => {
        const monday = date(
            new Date(2026, 11, 7)
        );

        const sunday = date(
            new Date(2026, 11, 13)
        );

        const nextMonday = date(
            new Date(2026, 11, 14)
        );

        expect(
            monday.isSame(sunday, "week")
        ).toBe(true);

        expect(
            sunday.isSame(nextMonday, "week")
        ).toBe(false);
    });

    it("compares hours", () => {
        expect(a.isSame(b, "hour")).toBe(false);
    });

    it("supports inclusive comparisons", () => {
        expect(a.isSameOrBefore(b)).toBe(true);
        expect(a.isSameOrBefore(a)).toBe(true);
        expect(b.isSameOrAfter(a)).toBe(true);
        expect(b.isSameOrAfter(b)).toBe(true);
    });

    it("checks exclusive ranges", () => {
        const start = a.subtract({ days: 1 });
        const end = a.add({ days: 1 });

        expect(a.isBetween(start, end))
            .toBe(true);

        expect(start.isBetween(start, end))
            .toBe(false);

        expect(end.isBetween(start, end))
            .toBe(false);
    });

    it("checks inclusive ranges", () => {
        expect(
            a.isBetween(a, b, {
                inclusivity: "[]"
            })
        ).toBe(true);

        expect(
            b.isBetween(a, b, {
                inclusivity: "[]"
            })
        ).toBe(true);
    });

    it("checks half-open ranges", () => {
        expect(
            a.isBetween(a, b, {
                inclusivity: "[)"
            })
        ).toBe(true);

        expect(
            b.isBetween(a, b, {
                inclusivity: "[)"
            })
        ).toBe(false);

        expect(
            b.isBetween(a, b, {
                inclusivity: "(]"
            })
        ).toBe(true);
    });

    it("checks ranges at calendar precision", () => {
        expect(
            a.isBetween(a, b, {
                unit: "day",
                inclusivity: "[]"
            })
        ).toBe(true);
    });

    it("rejects reversed ranges", () => {
        expect(() => a.isBetween(b, a))
            .toThrow(RangeError);
    });

    it("rejects invalid dates", () => {
        expect(() => a.isBefore("invalid"))
            .toThrow(RangeError);
    });

    it("checks weekends", () => {
        expect(
            date(new Date(2026, 11, 13))
                .isWeekend()
        ).toBe(true);
    });

    it("checks weekdays", () => {
        expect(
            date(new Date(2026, 11, 14))
                .isWeekday()
        ).toBe(true);
    });

    it("checks today", () => {
        vi.useFakeTimers();
        vi.setSystemTime(a.toDate());

        expect(a.isToday()).toBe(true);
        expect(b.isToday()).toBe(true);
    });

    it("checks tomorrow", () => {
        vi.useFakeTimers();
        vi.setSystemTime(a.toDate());

        expect(
            a.add({ days: 1 }).isTomorrow()
        ).toBe(true);
    });

    it("checks yesterday", () => {
        vi.useFakeTimers();
        vi.setSystemTime(a.toDate());

        expect(
            a.subtract({ days: 1 }).isYesterday()
        ).toBe(true);
    });

    it("checks past and future dates", () => {
        vi.useFakeTimers();
        vi.setSystemTime(a.toDate());

        expect(
            a.subtract({ seconds: 1 }).isPast()
        ).toBe(true);

        expect(
            a.add({ seconds: 1 }).isFuture()
        ).toBe(true);

        expect(a.isPast()).toBe(false);
        expect(a.isFuture()).toBe(false);
    });

    it("supports standalone comparison", () => {
        expect(
            compareDates(a.toDate(), b.toDate())
        ).toBe(-1);
    });

    it("supports standalone range checks", () => {
        expect(
            isBetweenDates(
                a.toDate(),
                a.toDate(),
                b.toDate(),
                { inclusivity: "[]" }
            )
        ).toBe(true);
    });
});
