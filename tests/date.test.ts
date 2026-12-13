import { describe, it, expect } from "vitest";
import { DateOption, date } from "../src";

describe("DateOption", () => {
    const input = new Date(2026, 11, 13, 23, 5, 30);

    it("creates a DateOption instance", () => {
        expect(date()).toBeInstanceOf(DateOption);
    });

    it("supports native getters", () => {
        const d = date(input);

        expect(d.getFullYear()).toBe(2026);
        expect(d.getMonth()).toBe(11);
        expect(d.getDate()).toBe(13);
        expect(d.getDay()).toBe(0);
    });

    it("supports human-friendly getters", () => {
        const d = date(input);

        expect(d.year).toBe(2026);
        expect(d.month).toBe(12);
        expect(d.day).toBe(13);
        expect(d.hour).toBe(23);
    });

    it("formats military time", () => {
        expect(date(input).getMilitaryTime())
            .toBe("23:05");
    });

    it("formats day, month and year", () => {
        expect(date(input).getDayMonthYearFormat())
            .toBe("13 December 2026");
    });

    it("supports localization", () => {
        expect(
            date(input)
                .locale("az-AZ")
                .getDayMonthYearFormat()
        ).toBe("13 dekabr 2026");
    });

    it("rejects invalid dates", () => {
        expect(() => date("invalid"))
            .toThrow(RangeError);
    });

    it("validates dates", () => {
        expect(DateOption.isValid(input)).toBe(true);
        expect(DateOption.isValid("invalid")).toBe(false);
    });

    it("copies the original native date", () => {
        const original = new Date(input);
        const d = date(original);

        original.setFullYear(2000);

        expect(d.year).toBe(2026);
    });

    it("does not expose its internal date", () => {
        const d = date(input);
        const native = d.toDate();

        native.setFullYear(2000);

        expect(d.year).toBe(2026);
    });

    it("clones instances", () => {
        const d = date(input);
        const copy = d.clone();

        expect(copy).not.toBe(d);
        expect(copy.getTime()).toBe(d.getTime());
    });

    it("serializes to ISO format", () => {
        expect(date(input).toISOString())
            .toBe(input.toISOString());
    });

    it("preserves locale when cloning", () => {
        const d = date(input).locale("az-AZ");

        expect(d.clone().getLocale()).toBe("az-AZ");
    });
});
