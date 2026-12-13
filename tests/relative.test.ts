
import {
    describe,
    it,
    expect,
    vi,
    afterEach
} from "vitest";

import {
    date,
    formatRelative,
    formatDuration
} from "../src";

describe("Relative time", () => {
    const now = date(
        new Date(2027, 0, 15, 12)
    );

    afterEach(() => {
        vi.useRealTimers();
    });

    it("formats past seconds", () => {
        expect(
            now.subtract({ seconds: 30 })
                .relativeTo(now)
        ).toBe("30 seconds ago");
    });

    it("formats future seconds", () => {
        expect(
            now.add({ seconds: 30 })
                .relativeTo(now)
        ).toBe("in 30 seconds");
    });

    it("formats minutes", () => {
        expect(
            now.subtract({ minutes: 5 })
                .relativeTo(now)
        ).toBe("5 minutes ago");
    });

    it("formats hours", () => {
        expect(
            now.add({ hours: 3 })
                .relativeTo(now)
        ).toBe("in 3 hours");
    });

    it("formats days", () => {
        expect(
            now.add({ days: 3 })
                .relativeTo(now)
        ).toBe("in 3 days");
    });

    it("formats weeks", () => {
        expect(
            now.subtract({ weeks: 2 })
                .relativeTo(now)
        ).toBe("2 weeks ago");
    });

    it("formats months", () => {
        expect(
            now.add({ months: 3 })
                .relativeTo(now)
        ).toBe("in 3 months");
    });

    it("formats years", () => {
        expect(
            now.subtract({ years: 2 })
                .relativeTo(now)
        ).toBe("2 years ago");
    });

    it("formats equal dates", () => {
        expect(now.relativeTo(now))
            .toBe("now");
    });

    it("formats yesterday", () => {
        expect(
            now.subtract({ days: 1 })
                .relativeTo(now)
        ).toBe("yesterday");
    });

    it("formats tomorrow", () => {
        expect(
            now.add({ days: 1 })
                .relativeTo(now)
        ).toBe("tomorrow");
    });

    it("supports numeric output", () => {
        expect(
            now.subtract({ days: 1 })
                .relativeTo(now, {
                    numeric: "always"
                })
        ).toBe("1 day ago");
    });

    it("supports explicit units", () => {
        expect(
            now.add({ hours: 48 })
                .relativeTo(now, {
                    unit: "hour"
                })
        ).toBe("in 48 hours");
    });

    it("supports quarters", () => {
        expect(
            now.add({ months: 6 })
                .relativeTo(now, {
                    unit: "quarter"
                })
        ).toBe("in 2 quarters");
    });

    it("rounds future values", () => {
        expect(
            now.add({ minutes: 90 })
                .relativeTo(now, {
                    unit: "hour"
                })
        ).toBe("in 2 hours");
    });

    it("rounds past values symmetrically", () => {
        expect(
            now.subtract({ minutes: 90 })
                .relativeTo(now, {
                    unit: "hour"
                })
        ).toBe("2 hours ago");
    });

    it("supports localization", () => {
        const expected =
            new Intl.RelativeTimeFormat(
                "az-AZ",
                { numeric: "auto" }
            ).format(-5, "minute");

        expect(
            now.subtract({ minutes: 5 })
                .locale("az-AZ")
                .relativeTo(now)
        ).toBe(expected);
    });

    it("supports locale overrides", () => {
        const expected =
            new Intl.RelativeTimeFormat(
                "ru-RU",
                { numeric: "auto" }
            ).format(-5, "minute");

        expect(
            now.subtract({ minutes: 5 })
                .relativeTo(now, {
                    locale: "ru-RU"
                })
        ).toBe(expected);
    });

    it("supports short formatting", () => {
        const expected =
            new Intl.RelativeTimeFormat(
                "en-US",
                {
                    numeric: "auto",
                    style: "short"
                }
            ).format(-5, "minute");

        expect(
            now.subtract({ minutes: 5 })
                .relativeTo(now, {
                    style: "short"
                })
        ).toBe(expected);
    });

    it("defaults to the current time", () => {
        vi.useFakeTimers();
        vi.setSystemTime(now.toDate());

        expect(
            now.subtract({ minutes: 5 })
                .relative()
        ).toBe("5 minutes ago");
    });

    it("supports standalone formatting", () => {
        expect(
            formatRelative(
                now.add({ hours: 3 }).toDate(),
                now.toDate()
            )
        ).toBe("in 3 hours");
    });

    it("rejects invalid dates", () => {
        expect(
            () => formatRelative(
                new Date(NaN),
                now.toDate()
            )
        ).toThrow(RangeError);
    });
});

describe("Human-readable durations", () => {
    it("formats multiple units", () => {
        expect(
            formatDuration({
                hours: 2,
                minutes: 15,
                seconds: 30
            })
        ).toBe(
            "2 hours, 15 minutes, 30 seconds"
        );
    });

    it("formats singular units", () => {
        expect(
            formatDuration({ hours: 1 })
        ).toBe("1 hour");
    });

    it("formats zero durations", () => {
        expect(formatDuration({}))
            .toBe("0 seconds");
    });

    it("omits zero units by default", () => {
        expect(
            formatDuration({
                hours: 2,
                minutes: 0
            })
        ).toBe("2 hours");
    });

    it("supports explicit zero units", () => {
        expect(
            formatDuration(
                {
                    hours: 2,
                    minutes: 0
                },
                { includeZero: true }
            )
        ).toBe("2 hours, 0 minutes");
    });

    it("limits the number of units", () => {
        expect(
            formatDuration(
                {
                    days: 1,
                    hours: 2,
                    minutes: 30
                },
                { maxUnits: 2 }
            )
        ).toBe("1 day, 2 hours");
    });

    it("rejects invalid limits", () => {
        expect(
            () => formatDuration(
                { days: 1 },
                { maxUnits: 0 }
            )
        ).toThrow(RangeError);
    });

    it("rejects invalid duration values", () => {
        expect(
            () => formatDuration({
                hours: Infinity
            })
        ).toThrow(RangeError);
    });

    it("supports negative durations", () => {
        expect(
            formatDuration({
                hours: -2,
                minutes: -15
            })
        ).toBe("-2 hours, -15 minutes");
    });

    it("formats milliseconds", () => {
        expect(
            formatDuration({
                milliseconds: 250
            })
        ).toBe("250 milliseconds");
    });

    it("humanizes duration since a date", () => {
        const start = date();
        const end = start.add({
            hours: 2,
            minutes: 15
        });

        expect(
            end.humanizeSince(start)
        ).toBe("2 hours, 15 minutes");
    });

    it("humanizes duration until a date", () => {
        const start = date();
        const end = start.add({
            hours: 2,
            minutes: 15
        });

        expect(
            start.humanizeUntil(end)
        ).toBe("2 hours, 15 minutes");
    });

    it("supports localized durations", () => {
        const expected = new Intl.NumberFormat(
            "ru-RU",
            {
                style: "unit",
                unit: "hour",
                unitDisplay: "long"
            }
        ).format(2);

        expect(
            formatDuration(
                { hours: 2 },
                { locale: "ru-RU" }
            )
        ).toBe(expected);
    });
});
