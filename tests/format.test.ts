
import { describe, it, expect } from "vitest";
import { date, formatDate } from "../src";

describe("Date formatting", () => {
    const native = new Date(2026, 11, 13, 23, 5, 9, 42);
    const d = date(native);

    it("formats full dates", () => {
        expect(d.format("YYYY-MM-DD"))
            .toBe("2026-12-13");
    });

    it("formats short years", () => {
        expect(d.format("YY")).toBe("26");
    });

    it("formats padded time", () => {
        expect(d.format("HH:mm:ss"))
            .toBe("23:05:09");
    });

    it("formats unpadded time", () => {
        expect(d.format("H:m:s"))
            .toBe("23:5:9");
    });

    it("formats 12-hour time", () => {
        expect(d.format("hh:mm A"))
            .toBe("11:05 PM");
    });

    it("formats lowercase meridiem", () => {
        expect(d.format("h:mm a"))
            .toBe("11:05 pm");
    });

    it("formats midnight correctly", () => {
        const midnight = date(new Date(2026, 0, 1));

        expect(midnight.format("hh:mm A"))
            .toBe("12:00 AM");
    });

    it("formats milliseconds", () => {
        expect(d.format("SSS")).toBe("042");
    });

    it("formats month names", () => {
        expect(d.format("MMM MMMM"))
            .toBe("Dec December");
    });

    it("formats weekdays", () => {
        expect(d.format("ddd dddd d"))
            .toBe("Sun Sunday 0");
    });

    it("supports localization", () => {
        expect(
            d.locale("az-AZ").format("D MMMM YYYY")
        ).toBe("13 dekabr 2026");
    });

    it("supports literal text", () => {
        expect(d.format("[Today is] dddd"))
            .toBe("Today is Sunday");
    });

    it("does not replace escaped tokens", () => {
        expect(d.format("[YYYY] YYYY"))
            .toBe("YYYY 2026");
    });

    it("formats timezone offsets", () => {
        expect(d.format("Z"))
            .toMatch(/^[+-]\d{2}:\d{2}$/);

        expect(d.format("ZZ"))
            .toBe(d.format("Z").replace(":", ""));
    });

    it("supports standalone formatting", () => {
        expect(formatDate(native, "YYYY-MM-DD"))
            .toBe("2026-12-13");
    });

    it("preserves the original formatting API", () => {
        expect(d.getMilitaryTime())
            .toBe("23:05");

        expect(d.getDayMonthYearFormat())
            .toBe("13 December 2026");
    });

    it("supports empty patterns", () => {
        expect(d.format("")).toBe("");
    });
});
