
import { describe, it, expect } from "vitest";
import { date, addDate, daysInMonth } from "../src";

describe("Date manipulation", () => {
    const d = date(new Date(2026, 11, 13, 12));

    it("adds days", () => {
        expect(
            d.add({ days: 5 }).format("YYYY-MM-DD")
        ).toBe("2026-12-18");
    });

    it("subtracts days", () => {
        expect(
            d.subtract({ days: 5 }).day
        ).toBe(8);
    });

    it("adds weeks", () => {
        expect(d.add({ weeks: 1 }).day).toBe(20);
    });

    it("adds months", () => {
        expect(
            d.add({ months: 2 }).format("YYYY-MM-DD")
        ).toBe("2027-02-13");
    });

    it("adds years", () => {
        expect(d.add({ years: 1 }).year).toBe(2027);
    });

    it("adds multiple units", () => {
        expect(
            d.add({
                years: 1,
                months: 1,
                days: 2,
                hours: 3
            }).format("YYYY-MM-DD HH:mm")
        ).toBe("2028-01-15 15:00");
    });

    it("handles negative durations", () => {
        expect(d.add({ days: -5 }).day).toBe(8);
    });

    it("handles month-end overflow", () => {
        expect(
            date(new Date(2027, 0, 31))
                .add({ months: 1 })
                .format("YYYY-MM-DD")
        ).toBe("2027-02-28");
    });

    it("handles leap-year February", () => {
        expect(
            date(new Date(2028, 0, 31))
                .add({ months: 1 })
                .format("YYYY-MM-DD")
        ).toBe("2028-02-29");
    });

    it("handles adding years to leap day", () => {
        expect(
            date(new Date(2028, 1, 29))
                .add({ years: 1 })
                .format("YYYY-MM-DD")
        ).toBe("2029-02-28");
    });

    it("handles subtracting months", () => {
        expect(
            date(new Date(2027, 2, 31))
                .subtract({ months: 1 })
                .format("YYYY-MM-DD")
        ).toBe("2027-02-28");
    });

    it("sets date components", () => {
        expect(
            d.set({
                year: 2030,
                month: 6,
                day: 15
            }).format("YYYY-MM-DD")
        ).toBe("2030-06-15");
    });

    it("sets time components", () => {
        expect(
            d.set({
                hour: 9,
                minute: 30,
                second: 15
            }).format("HH:mm:ss")
        ).toBe("09:30:15");
    });

    it("clamps day when setting a month", () => {
        expect(
            date(new Date(2027, 0, 31))
                .set({ month: 2 })
                .day
        ).toBe(28);
    });

    it("rejects invalid months", () => {
        expect(() => d.set({ month: 13 }))
            .toThrow(RangeError);
    });

    it("rejects invalid days", () => {
        expect(() => d.set({ day: 32 }))
            .toThrow(RangeError);
    });

    it("rejects fractional durations", () => {
        expect(() => d.add({ days: 1.5 }))
            .toThrow(RangeError);
    });

    it("rejects infinite durations", () => {
        expect(() => d.add({ years: Infinity }))
            .toThrow(RangeError);
    });

    it("preserves the original instance", () => {
        d.add({ days: 10 });
        d.subtract({ months: 2 });
        d.set({ year: 2030 });

        expect(d.format("YYYY-MM-DD"))
            .toBe("2026-12-13");
    });

    it("preserves locale", () => {
        expect(
            d.locale("az-AZ")
                .add({ months: 1 })
                .getLocale()
        ).toBe("az-AZ");
    });

    it("supports method chaining", () => {
        expect(
            d.add({ days: 5 })
                .subtract({ days: 2 })
                .set({ hour: 15 })
                .format("YYYY-MM-DD HH:mm")
        ).toBe("2026-12-16 15:00");
    });

    it("supports standalone manipulation", () => {
        const original = new Date(2026, 11, 13);
        const result = addDate(original, { days: 1 });

        expect(result.getDate()).toBe(14);
        expect(original.getDate()).toBe(13);
    });

    it("calculates days in a month", () => {
        expect(daysInMonth(2027, 2)).toBe(28);
        expect(daysInMonth(2028, 2)).toBe(29);
        expect(daysInMonth(2027, 1)).toBe(31);
        expect(daysInMonth(2027, 4)).toBe(30);
        expect(daysInMonth(1900, 2)).toBe(28);
        expect(daysInMonth(2000, 2)).toBe(29);
    });

    it("adds exact elapsed hours", () => {
        expect(
            d.add({ hours: 24 }).getTime() -
            d.getTime()
        ).toBe(86_400_000);
    });
});
