
import { describe, it, expect } from "vitest";

import {
    date,
    range,
    DateRange
} from "../src";

describe("Date ranges", () => {
    const day = (n: number) =>
        date(new Date(2027, 0, n));

    const period = range(day(1), day(10));

    it("creates a DateRange instance", () => {
        expect(period).toBeInstanceOf(DateRange);
    });

    it("exposes range boundaries", () => {
        expect(period.start.day).toBe(1);
        expect(period.end.day).toBe(10);
    });

    it("rejects reversed ranges", () => {
        expect(() => range(day(10), day(1)))
            .toThrow(RangeError);
    });

    it("supports zero-length ranges", () => {
        const single = range(day(1), day(1));

        expect(single.diff()).toBe(0);
        expect(single.toArray()).toHaveLength(1);
    });

    it("contains dates inside the range", () => {
        expect(period.contains(day(5)))
            .toBe(true);
    });

    it("includes both boundaries", () => {
        expect(period.contains(day(1)))
            .toBe(true);

        expect(period.contains(day(10)))
            .toBe(true);
    });

    it("excludes dates outside the range", () => {
        expect(period.contains(day(11)))
            .toBe(false);
    });

    it("contains entire ranges", () => {
        expect(
            period.containsRange(
                range(day(2), day(8))
            )
        ).toBe(true);
    });

    it("rejects partially contained ranges", () => {
        expect(
            period.containsRange(
                range(day(5), day(15))
            )
        ).toBe(false);
    });

    it("detects overlapping ranges", () => {
        expect(
            period.overlaps(
                range(day(5), day(15))
            )
        ).toBe(true);
    });

    it("detects touching boundaries", () => {
        expect(
            period.overlaps(
                range(day(10), day(15))
            )
        ).toBe(true);
    });

    it("detects disjoint ranges", () => {
        expect(
            period.overlaps(
                range(day(11), day(15))
            )
        ).toBe(false);
    });

    it("calculates intersections", () => {
        const result = period.intersection(
            range(day(5), day(15))
        );

        expect(result?.start.day).toBe(5);
        expect(result?.end.day).toBe(10);
    });

    it("returns null for disjoint intersections", () => {
        expect(
            period.intersection(
                range(day(11), day(15))
            )
        ).toBeNull();
    });

    it("combines overlapping ranges", () => {
        const result = period.union(
            range(day(5), day(15))
        );

        expect(result?.start.day).toBe(1);
        expect(result?.end.day).toBe(15);
    });

    it("does not combine disjoint ranges", () => {
        expect(
            period.union(
                range(day(11), day(15))
            )
        ).toBeNull();
    });

    it("compares identical ranges", () => {
        expect(
            period.isSame(
                range(day(1), day(10))
            )
        ).toBe(true);
    });

    it("calculates range length", () => {
        expect(period.diff("day")).toBe(9);
    });

    it("calculates structured duration", () => {
        expect(period.duration().days)
            .toBe(9);
    });

    it("generates daily arrays", () => {
        expect(
            period.toArray().map(d => d.day)
        ).toEqual([
            1, 2, 3, 4, 5,
            6, 7, 8, 9, 10
        ]);
    });

    it("supports custom stepping", () => {
        expect(
            period.toArray({ days: 3 })
                .map(d => d.day)
        ).toEqual([1, 4, 7, 10]);
    });

    it("does not force the final boundary", () => {
        expect(
            period.toArray({ days: 4 })
                .map(d => d.day)
        ).toEqual([1, 5, 9]);
    });

    it("supports excluding the end", () => {
        expect(
            period.toArray(
                { days: 1 },
                { includeEnd: false }
            )
        ).toHaveLength(9);
    });

    it("supports native iteration", () => {
        expect(
            [...period].map(d => d.day)
        ).toHaveLength(10);
    });

    it("supports lazy iteration", () => {
        const iterator = period.iterate({
            days: 2
        });

        expect(iterator.next().value)
            .toEqual(day(1));

        expect(iterator.next().value)
            .toEqual(day(3));
    });

    it("rejects zero steps", () => {
        expect(
            () => period.toArray({ days: 0 })
        ).toThrow(RangeError);
    });

    it("rejects negative steps", () => {
        expect(
            () => period.toArray({ days: -1 })
        ).toThrow(RangeError);
    });

    it("rejects fractional steps", () => {
        expect(
            () => period.toArray({ days: 0.5 })
        ).toThrow(RangeError);
    });

    it("enforces array limits", () => {
        expect(
            () => period.toArray(
                { days: 1 },
                { limit: 5 }
            )
        ).toThrow(RangeError);
    });

    it("accepts exact array limits", () => {
        expect(
            period.toArray(
                { days: 1 },
                { limit: 10 }
            )
        ).toHaveLength(10);
    });

    it("preserves locale during iteration", () => {
        const localized = range(
            day(1),
            day(3),
            { locale: "az-AZ" }
        );

        expect(
            localized.toArray().every(
                d => d.getLocale() === "az-AZ"
            )
        ).toBe(true);
    });

    it("clones ranges", () => {
        const copy = period.clone();

        expect(copy).not.toBe(period);
        expect(copy.isSame(period)).toBe(true);
    });

    it("serializes ranges", () => {
        expect(period.toJSON()).toEqual({
            start: day(1).toISOString(),
            end: day(10).toISOString()
        });
    });

    it("preserves immutability", () => {
        period.start.add({ years: 5 });

        expect(period.start.year).toBe(2027);
    });
});
