import { describe, it, expect } from "vitest";

import {
    date,
    getSystemTimezone,
    addDate,
    setDate
} from "../src";

describe("Native timezone fast paths", () => {
    const input = new Date(2026, 0, 31, 12);

    const d = date(input);

    it("uses the system timezone by default", () => {
        expect(d.getTimezone())
            .toBe(getSystemTimezone());
    });

    it("preserves calendar addition semantics", () => {
        const duration = {
            months: 1,
            days: 2,
            hours: 3
        };

        expect(d.add(duration).getTime())
            .toBe(addDate(input, duration).getTime());
    });

    it("preserves calendar setting semantics", () => {
        const values = {
            month: 2,
            hour: 15
        };

        expect(d.set(values).getTime())
            .toBe(setDate(input, values).getTime());
    });

    it("preserves the original instance", () => {
        d.add({ days: 10 });

        expect(d.getTime()).toBe(input.getTime());
    });

    it("preserves zero-duration additions", () => {
        expect(d.add({}).getTime())
            .toBe(d.getTime());
    });

    it("preserves arbitrary timezone arithmetic", () => {
        const start = date(
            "2026-03-07T12:00:00",
            { timezone: "America/New_York" }
        );

        expect(
            start.add({ days: 1 }).diff(start, "hour")
        ).toBe(23);
    });

    it("preserves explicit disambiguation", () => {
        const start = date(
            "2026-03-07T12:00:00",
            { timezone: "America/New_York" }
        );

        expect(() => start.set(
            {
                day: 8,
                hour: 2,
                minute: 30
            },
            { disambiguation: "reject" }
        )).toThrow(RangeError);
    });
});