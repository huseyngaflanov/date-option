
import { describe, it, expect } from "vitest";

import {
    date,
    isLeapYear,
    daysInYear,
    getISOWeek
} from "../src";

describe("Calendar operations", () => {
    const d = date(
        new Date(2026, 11, 13, 15, 42, 37, 123)
    );

    it("calculates the start of a year", () => {
        expect(
            d.startOf("year")
                .format("YYYY-MM-DD HH:mm:ss.SSS")
        ).toBe("2026-01-01 00:00:00.000");
    });

    it("calculates the end of a year", () => {
        expect(
            d.endOf("year")
                .format("YYYY-MM-DD HH:mm:ss.SSS")
        ).toBe("2026-12-31 23:59:59.999");
    });

    it("calculates the start of a quarter", () => {
        expect(
            d.startOf("quarter").format("YYYY-MM-DD")
        ).toBe("2026-10-01");
    });

    it("calculates the end of a quarter", () => {
        expect(
            d.endOf("quarter").format("YYYY-MM-DD")
        ).toBe("2026-12-31");
    });

    it("calculates the start of a month", () => {
        expect(
            d.startOf("month").format("YYYY-MM-DD")
        ).toBe("2026-12-01");
    });

    it("calculates the end of a month", () => {
        expect(
            d.endOf("month").format("YYYY-MM-DD")
        ).toBe("2026-12-31");
    });

    it("handles the end of leap-year February", () => {
        expect(
            date(new Date(2028, 1, 10))
                .endOf("month").day
        ).toBe(29);
    });

    it("handles the end of ordinary February", () => {
        expect(
            date(new Date(2027, 1, 10))
                .endOf("month").day
        ).toBe(28);
    });

    it("starts weeks on Monday", () => {
        expect(
            d.startOf("week").format("YYYY-MM-DD")
        ).toBe("2026-12-07");
    });

    it("ends weeks on Sunday", () => {
        expect(
            d.endOf("week")
                .format("YYYY-MM-DD HH:mm:ss.SSS")
        ).toBe("2026-12-13 23:59:59.999");
    });

    it("calculates the start of a day", () => {
        expect(
            d.startOf("day").format("HH:mm:ss.SSS")
        ).toBe("00:00:00.000");
    });

    it("calculates the end of a day", () => {
        expect(
            d.endOf("day").format("HH:mm:ss.SSS")
        ).toBe("23:59:59.999");
    });

    it("calculates the start of an hour", () => {
        expect(
            d.startOf("hour").format("HH:mm:ss.SSS")
        ).toBe("15:00:00.000");
    });

    it("calculates the end of an hour", () => {
        expect(
            d.endOf("hour").format("HH:mm:ss.SSS")
        ).toBe("15:59:59.999");
    });

    it("calculates the start of a minute", () => {
        expect(
            d.startOf("minute").format("HH:mm:ss.SSS")
        ).toBe("15:42:00.000");
    });

    it("calculates the end of a minute", () => {
        expect(
            d.endOf("minute").format("HH:mm:ss.SSS")
        ).toBe("15:42:59.999");
    });

    it("calculates the start of a second", () => {
        expect(
            d.startOf("second").millisecond
        ).toBe(0);
    });

    it("calculates the end of a second", () => {
        expect(
            d.endOf("second").millisecond
        ).toBe(999);
    });

    it("preserves milliseconds", () => {
        expect(
            d.startOf("millisecond").getTime()
        ).toBe(d.getTime());

        expect(
            d.endOf("millisecond").getTime()
        ).toBe(d.getTime());
    });

    it("detects leap years", () => {
        expect(isLeapYear(2028)).toBe(true);
        expect(isLeapYear(2027)).toBe(false);
        expect(isLeapYear(1900)).toBe(false);
        expect(isLeapYear(2000)).toBe(true);
        expect(d.isLeapYear()).toBe(false);
    });

    it("calculates days in a year", () => {
        expect(daysInYear(2028)).toBe(366);
        expect(daysInYear(2027)).toBe(365);
        expect(d.daysInYear()).toBe(365);
    });

    it("calculates days in a month", () => {
        expect(d.daysInMonth()).toBe(31);
    });

    it("calculates day of year", () => {
        expect(d.dayOfYear()).toBe(347);

        expect(
            date(new Date(2026, 0, 1)).dayOfYear()
        ).toBe(1);

        expect(
            date(new Date(2028, 11, 31)).dayOfYear()
        ).toBe(366);
    });

    it("calculates quarters", () => {
        expect(d.quarter()).toBe(4);

        expect(
            date(new Date(2026, 0, 1)).quarter()
        ).toBe(1);

        expect(
            date(new Date(2026, 3, 1)).quarter()
        ).toBe(2);

        expect(
            date(new Date(2026, 6, 1)).quarter()
        ).toBe(3);
    });

    it("compares quarters", () => {
        expect(
            d.isSame(
                new Date(2026, 9, 1),
                "quarter"
            )
        ).toBe(true);
    });

    it("calculates ISO week numbers", () => {
        expect(d.weekOfYear()).toBe(50);
        expect(d.weekYear()).toBe(2026);
    });

    it("handles ISO week-year boundaries", () => {
        expect(
            getISOWeek(new Date(2027, 0, 1))
        ).toEqual({
            week: 53,
            year: 2026
        });

        expect(
            getISOWeek(new Date(2027, 0, 4))
        ).toEqual({
            week: 1,
            year: 2027
        });
    });

    it("preserves immutability", () => {
        d.startOf("year");
        d.endOf("month");

        expect(
            d.format("YYYY-MM-DD HH:mm:ss.SSS")
        ).toBe("2026-12-13 15:42:37.123");
    });

    it("preserves locale", () => {
        expect(
            d.locale("az-AZ")
                .startOf("month")
                .getLocale()
        ).toBe("az-AZ");
    });

    it("rejects invalid units", () => {
        expect(
            () => d.startOf("invalid" as never)
        ).toThrow(RangeError);
    });
});
