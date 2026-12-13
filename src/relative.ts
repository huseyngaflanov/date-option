
import type {
    Duration,
    RelativeTimeUnit,
    RelativeOptions,
    DurationFormatOptions
} from "./types";

import { diffDates } from "./duration";

const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function selectUnit(
    target: Date,
    reference: Date,
    timezone?: string
): RelativeTimeUnit {
    const elapsed = Math.abs(
        target.getTime() - reference.getTime()
    );

    if (elapsed < MINUTE) return "second";
    if (elapsed < HOUR) return "minute";
    if (elapsed < DAY) return "hour";

    const months = Math.abs(
        diffDates(target, reference, "month", {
            fractional: true,
            timezone
        })
    );

    if (months >= 12) return "year";
    if (months >= 1) return "month";
    if (elapsed >= 7 * DAY) return "week";

    return "day";
}

export function formatRelative(
    target: Date,
    reference: Date = new Date(),
    options: RelativeOptions = {}
): string {
    if (
        !Number.isFinite(target.getTime()) ||
        !Number.isFinite(reference.getTime())
    ) {
        throw new RangeError("Invalid date");
    }

    const {
        locale = "en-US",
        numeric = "auto",
        style = "long"
    } = options;

    const unit = options.unit ??
        selectUnit(
            target,
            reference,
            options.timezone
        );

    const difference = diffDates(
        target,
        reference,
        unit,
        {
            fractional: true,
            timezone: options.timezone
        }
    );

    // Round symmetrically in both directions.
    const value = Math.sign(difference) *
        Math.round(Math.abs(difference));

    const formatter = new Intl.RelativeTimeFormat(
        locale,
        {
            numeric,
            style
        }
    );

    return formatter.format(
        value === 0 ? 0 : value,
        unit
    );
}

const DURATION_UNITS = [
    ["years", "year"],
    ["months", "month"],
    ["weeks", "week"],
    ["days", "day"],
    ["hours", "hour"],
    ["minutes", "minute"],
    ["seconds", "second"],
    ["milliseconds", "millisecond"]
] as const;

export function formatDuration(
    duration: Duration,
    options: DurationFormatOptions = {}
): string {
    const {
        locale = "en-US",
        style = "long",
        maxUnits = 8,
        includeZero = false
    } = options;

    if (
        !Number.isSafeInteger(maxUnits) ||
        maxUnits < 1
    ) {
        throw new RangeError(
            "maxUnits must be a positive integer"
        );
    }

    const entries: string[] = [];

    for (const [key, unit] of DURATION_UNITS) {
        const value = duration[key];

        if (value === undefined) {
            continue;
        }

        if (!Number.isSafeInteger(value)) {
            throw new RangeError(
                `Invalid duration value: ${key}`
            );
        }

        if (value === 0 && !includeZero) {
            continue;
        }

        const formatter = new Intl.NumberFormat(
            locale,
            {
                style: "unit",
                unit,
                unitDisplay: style
            }
        );

        if (entries.length < maxUnits) {
            entries.push(formatter.format(value));
        }
    }

    if (entries.length === 0) {
        return new Intl.NumberFormat(locale, {
            style: "unit",
            unit: "second",
            unitDisplay: style
        }).format(0);
    }

    return entries.join(", ");
}
