
import { describe, it, expect } from "vitest";

import {
    date,
    diffDates,
    durationBetween
} from "../src";

describe("Date differences and durations", () => {
    const a = date(new Date(2026, 11, 13, 10));
    const b = a.add({
        hours: 5,
        minutes: 30
    });

    it("calculates milliseconds", () => {
        expect(b.diff(a)).toBe(19_800_000);
    });

    it("calculates seconds", () => {
        expect(b.diff(a, "second"))
            .toBe(19_800);
    });

    it("calculates minutes", () => {
        expect(b.diff(a, "minute"))
            .toBe(330);
    });

    it("calculates whole hours", () => {
        expect(b.diff(a, "hour")).toBe(5);
    });

    it("calculates fractional hours", () => {
        expect(
            b.diff(a, "hour", {
                fractional: true
            })
        ).toBe(5.5);
    });

    it("supports negative differences", () => {
        expect(a.diff(b, "hour")).toBe(-5);
    });

    it("supports negative fractions", () => {
        expect(
            a.diff(b, "hour", {
                fractional: true
            })
        ).toBe(-5.5);
    });

    it("calculates elapsed days", () => {
        expect(
            a.add({ hours: 48 }).diff(a, "day")
        ).toBe(2);
    });

    it("calculates elapsed weeks", () => {
        expect(
            a.add({ hours: 336 }).diff(a, "week")
        ).toBe(2);
    });

    it("calculates whole months", () => {
        expect(
            a.add({ months: 3 }).diff(a, "month")
        ).toBe(3);
    });

    it("calculates whole years", () => {
        expect(
            a.add({ years: 3 }).diff(a, "year")
        ).toBe(3);
    });

    it("calculates quarters", () => {
        expect(
            a.add({ months: 6 }).diff(a, "quarter")
        ).toBe(2);
    });

    it("calculates fractional years", () => {
        expect(
            a.add({ months: 6 }).diff(a, "year", {
                fractional: true
            })
        ).toBe(0.5);
    });

    it("handles month-end clamping", () => {
        const start = date(
            new Date(2027, 0, 31)
        );

        const end = start.add({ months: 1 });

        expect(end.diff(start, "month"))
            .toBe(1);
    });

    it("handles leap-year differences", () => {
        const start = date(
            new Date(2028, 1, 29)
        );

        expect(
            start.add({ years: 1 })
                .diff(start, "year")
        ).toBe(1);
    });

    it("handles incomplete months", () => {
        const start = date(
            new Date(2027, 0, 15)
        );

        const end = date(
            new Date(2027, 1, 14)
        );

        expect(end.diff(start, "month"))
            .toBe(0);
    });

    it("handles equal dates", () => {
        expect(a.diff(a)).toBe(0);
        expect(a.diff(a, "month")).toBe(0);
    });

    it("does not return negative zero", () => {
        expect(
            Object.is(a.diff(b, "day"), -0)
        ).toBe(false);
    });

    it("calculates structured durations", () => {
        const start = date(
            new Date(2026, 0, 1)
        );

        const end = start.add({
            years: 1,
            months: 2,
            days: 14,
            hours: 5,
            minutes: 30,
            seconds: 10,
            milliseconds: 123
        });

        expect(end.durationSince(start))
            .toEqual({
                years: 1,
                months: 2,
                weeks: 0,
                days: 14,
                hours: 5,
                minutes: 30,
                seconds: 10,
                milliseconds: 123
            });
    });

    it("calculates duration until a date", () => {
        expect(a.durationUntil(b))
            .toEqual(b.durationSince(a));
    });

    it("calculates negative durations", () => {
        expect(a.durationSince(b))
            .toEqual({
                years: 0,
                months: 0,
                weeks: 0,
                days: 0,
                hours: -5,
                minutes: -30,
                seconds: 0,
                milliseconds: 0
            });
    });

    it("calculates zero durations", () => {
        expect(a.durationSince(a))
            .toEqual({
                years: 0,
                months: 0,
                weeks: 0,
                days: 0,
                hours: 0,
                minutes: 0,
                seconds: 0,
                milliseconds: 0
            });
    });

    it("reconstructs a positive duration", () => {
        const end = a.add({
            years: 2,
            months: 3,
            days: 10,
            hours: 4
        });

        const duration = end.durationSince(a);

        expect(a.add(duration).getTime())
            .toBe(end.getTime());
    });

    it("rejects invalid dates", () => {
        expect(() => a.diff("invalid"))
            .toThrow(RangeError);
    });

    it("rejects unsupported units", () => {
        expect(
            () => a.diff(b, "invalid" as never)
        ).toThrow(RangeError);
    });

    it("supports standalone differences", () => {
        expect(
            diffDates(
                b.toDate(),
                a.toDate(),
                "minute"
            )
        ).toBe(330);
    });

    it("supports standalone durations", () => {
        expect(
            durationBetween(
                a.toDate(),
                b.toDate()
            )
        ).toEqual(a.durationUntil(b));
    });
});
