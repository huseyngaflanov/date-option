
import type { DateComponents } from "./types";

export function getSystemTimezone(): string {
    return Intl.DateTimeFormat()
        .resolvedOptions()
        .timeZone;
}

export function normalizeTimezone(
    timezone: string
): string {
    return new Intl.DateTimeFormat("en-US", {
        timeZone: timezone
    }).resolvedOptions().timeZone;
}

export function isValidTimezone(
    timezone: string
): boolean {
    try {
        normalizeTimezone(timezone);
        return true;
    } catch {
        return false;
    }
}

const formatters = new Map<
    string,
    Intl.DateTimeFormat
>();

function getFormatter(
    timezone: string
): Intl.DateTimeFormat {
    let formatter = formatters.get(timezone);

    if (!formatter) {
        formatter = new Intl.DateTimeFormat(
            "en-US",
            {
                timeZone: timezone,
                calendar: "gregory",
                numberingSystem: "latn",
                year: "numeric",
                month: "numeric",
                day: "numeric",
                hour: "numeric",
                minute: "numeric",
                second: "numeric",
                era: "short",
                hourCycle: "h23"
            }
        );

        if (formatters.size >= 64) {
            formatters.clear();
        }

        formatters.set(timezone, formatter);
    }

    return formatter;
}

export function getZonedComponents(
    date: Date,
    timezone: string
): DateComponents {
    if (!Number.isFinite(date.getTime())) {
        throw new RangeError("Invalid date");
    }

    const parts = getFormatter(timezone)
        .formatToParts(date);

    const values = Object.fromEntries(
        parts.map(part => [
            part.type,
            part.value
        ])
    );

    const year = values.era === "BC"
        ? 1 - Number(values.year)
        : Number(values.year);

    const month = Number(values.month);
    const day = Number(values.day);

    const calendar = new Date(0);

    calendar.setUTCFullYear(
        year,
        month - 1,
        day
    );

    return {
        year,
        month,
        day,
        weekday: calendar.getUTCDay(),
        hour: Number(values.hour),
        minute: Number(values.minute),
        second: Number(values.second),
        millisecond: date.getUTCMilliseconds()
    };
}

export function getTimezoneOffset(
    date: Date,
    timezone: string
): number {
    const c = getZonedComponents(
        date,
        timezone
    );

    const local = new Date(0);

    local.setUTCFullYear(
        c.year,
        c.month - 1,
        c.day
    );

    local.setUTCHours(
        c.hour,
        c.minute,
        c.second,
        c.millisecond
    );

    return (
        date.getTime() - local.getTime()
    ) / 60_000;
}

export function getTimezoneName(
    date: Date,
    timezone: string,
    locale = "en-US",
    style: "short" | "long" = "short"
): string {
    const parts = new Intl.DateTimeFormat(
        locale,
        {
            timeZone: timezone,
            timeZoneName: style
        }
    ).formatToParts(date);

    return parts.find(
        part => part.type === "timeZoneName"
    )?.value ?? timezone;
}
