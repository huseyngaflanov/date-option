
import { describe, it, expect } from "vitest";

import {
    date,
    DateOption,
    getZonedComponents,
    isValidTimezone,
    getSystemTimezone,
    formatDate
} from "../src";

describe("Timezone support", () => {
    const d = date("2026-12-14T00:00:00Z");

    it("supports Baku time", () => {
        expect(
            d.tz("Asia/Baku").hour
        ).toBe(4);
    });

    it("supports London time", () => {
        expect(
            d.tz("Europe/London").hour
        ).toBe(0);
    });

    it("handles calendar date changes", () => {
        expect(
            d.tz("America/New_York")
                .format("YYYY-MM-DD HH:mm")
        ).toBe("2026-12-13 19:00");
    });

    it("supports UTC", () => {
        expect(
            d.utc().format("HH:mm Z")
        ).toBe("00:00 +00:00");
    });

    it("preserves the original timestamp", () => {
        expect(
            d.tz("Asia/Baku").getTime()
        ).toBe(d.getTime());
    });

    it("preserves ISO serialization", () => {
        expect(
            d.tz("Asia/Baku").toISOString()
        ).toBe(d.toISOString());
    });

    it("formats positive offsets", () => {
        expect(
            d.tz("Asia/Baku").format("Z")
        ).toBe("+04:00");
    });

    it("formats negative offsets", () => {
        expect(
            d.tz("America/New_York").format("Z")
        ).toBe("-05:00");
    });

    it("supports fractional timezone offsets", () => {
        expect(
            d.tz("Asia/Kolkata").format("HH:mm Z")
        ).toBe("05:30 +05:30");
    });

    it("supports 45-minute offsets", () => {
        expect(
            d.tz("Asia/Kathmandu").format("Z")
        ).toBe("+05:45");
    });

    it("handles daylight saving time", () => {
        const winter = date(
            "2026-01-15T12:00:00Z"
        ).tz("America/New_York");

        const summer = date(
            "2026-07-15T12:00:00Z"
        ).tz("America/New_York");

        expect(winter.format("Z")).toBe("-05:00");
        expect(summer.format("Z")).toBe("-04:00");
    });

    it("accepts timezone constructor options", () => {
        expect(
            date(d, {
                timezone: "Asia/Baku"
            }).hour
        ).toBe(4);
    });

    it("preserves timezone when cloning", () => {
        expect(
            d.tz("Asia/Baku")
                .clone()
                .getTimezone()
        ).toBe("Asia/Baku");
    });

    it("preserves timezone when changing locale", () => {
        expect(
            d.tz("Asia/Baku")
                .locale("az-AZ")
                .getTimezone()
        ).toBe("Asia/Baku");
    });

    it("preserves locale when changing timezone", () => {
        expect(
            d.locale("az-AZ")
                .tz("Asia/Baku")
                .getLocale()
        ).toBe("az-AZ");
    });

    it("rejects invalid timezones", () => {
        expect(
            () => d.tz("Invalid/Timezone")
        ).toThrow(RangeError);
    });

    it("validates timezone identifiers", () => {
        expect(
            isValidTimezone("Asia/Baku")
        ).toBe(true);

        expect(
            DateOption.isValidTimezone("Invalid/Zone")
        ).toBe(false);
    });

    it("supports system timezone", () => {
        expect(d.utc().local().getTimezone())
            .toBe(getSystemTimezone());
    });

    it("supports standalone timezone components", () => {
        expect(
            getZonedComponents(
                d.toDate(),
                "Asia/Baku"
            ).hour
        ).toBe(4);
    });

    it("supports standalone timezone formatting", () => {
        expect(
            formatDate(
                d.toDate(),
                "HH:mm Z",
                "en-US",
                "Asia/Baku"
            )
        ).toBe("04:00 +04:00");
    });

    it("formats timezone identifiers", () => {
        expect(
            d.tz("Asia/Baku").format("VV")
        ).toBe("Asia/Baku");
    });

    it("calculates the native-style offset", () => {
        expect(
            d.tz("Asia/Baku")
                .getTimezoneOffset()
        ).toBe(-240);
    });
});
