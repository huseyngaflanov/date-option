
import { describe, it, expect } from "vitest";

import { date } from "../src";

describe("Timezone-aware durations", () => {
    const timezone = "America/New_York";

    const spring = date(
        "2026-03-07T12:00:00",
        { timezone }
    );

    const autumn = date(
        "2026-10-31T12:00:00",
        { timezone }
    );

    it("calculates spring calendar durations", () => {
        const end = spring.add({ days: 1 });

        expect(end.durationSince(spring).days)
            .toBe(1);

        expect(end.durationSince(spring).hours)
            .toBe(0);
    });

    it("calculates autumn calendar durations", () => {
        const end = autumn.add({ days: 1 });

        expect(end.durationSince(autumn).days)
            .toBe(1);

        expect(end.durationSince(autumn).hours)
            .toBe(0);
    });

    it("preserves elapsed hour differences", () => {
        expect(
            spring.add({ days: 1 })
                .diff(spring, "hour")
        ).toBe(23);

        expect(
            autumn.add({ days: 1 })
                .diff(autumn, "hour")
        ).toBe(25);
    });

    it("calculates zoned month differences", () => {
        const start = date(
            "2026-03-01T12:00:00",
            { timezone }
        );

        const end = start.add({ months: 1 });

        expect(end.diff(start, "month"))
            .toBe(1);
    });

    it("calculates zoned year differences", () => {
        const end = spring.add({ years: 1 });

        expect(end.diff(spring, "year"))
            .toBe(1);
    });

    it("supports fractional month differences", () => {
        const end = spring.add({ months: 1 });

        expect(
            end.diff(spring, "month", {
                fractional: true
            })
        ).toBe(1);
    });

    it("reconstructs positive durations", () => {
        const end = spring.add({
            months: 2,
            days: 3,
            hours: 5,
            minutes: 15
        });

        const duration =
            spring.durationUntil(end);

        expect(
            spring.add(duration).getTime()
        ).toBe(end.getTime());
    });

    it("supports negative durations", () => {
        const end = spring.add({ days: 1 });

        expect(
            spring.durationSince(end).days
        ).toBe(-1);
    });

    it("humanizes calendar days across DST", () => {
        const end = spring.add({ days: 1 });

        expect(
            spring.humanizeUntil(end)
        ).toBe("1 day");
    });

    it("formats relative calendar months", () => {
        const end = spring.add({ months: 3 });

        expect(
            end.relativeTo(spring, {
                unit: "month"
            })
        ).toBe("in 3 months");
    });
});
