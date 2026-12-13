import {
    getZonedComponents,
    getTimezoneOffset,
    getTimezoneName,
    getSystemTimezone
} from "./timezone";
import type { DateComponents } from "./types";

const TOKEN_PATTERN =
    /\[([^\]]*)\]|YYYY|YY|MMMM|MMM|MM|M|DD|D|dddd|ddd|d|HH|H|hh|h|mm|m|ss|s|SSS|A|a|ZZ|Z|zz|z|VV/g;

function pad(value: number, length = 2): string {
    return String(value).padStart(length, "0");
}

function formatOffset(
    date: Date,
    separator: string,
    timezone?: string
): string {
    const offset = Math.round(
        -(timezone
            ? getTimezoneOffset(date, timezone)
            : date.getTimezoneOffset())
    );

    const sign = offset >= 0 ? "+" : "-";
    const absolute = Math.abs(offset);

    const hours = Math.floor(absolute / 60);
    const minutes = absolute % 60;

    return `${sign}${pad(hours)}${separator}${pad(minutes)}`;
}

const localizedFormatters =
    new Map<string, Intl.DateTimeFormat>();

function localizedName(
    date: Date,
    locale: string,
    options: Intl.DateTimeFormatOptions,
    timezone?: string
): string {
    const key = JSON.stringify([
        locale,
        timezone,
        options
    ]);

    let formatter = localizedFormatters.get(key);

    if (!formatter) {
        formatter = new Intl.DateTimeFormat(
            locale,
            {
                calendar: "gregory",
                ...options,
                timeZone: timezone
            }
        );

        if (localizedFormatters.size >= 128) {
            localizedFormatters.clear();
        }

        localizedFormatters.set(key, formatter);
    }

    return formatter.format(date);
}

export function formatDate(
    date: Date,
    pattern: string,
    locale = "en-US",
    timezone?: string,
    components?: DateComponents
): string {
    const c = components ?? getZonedComponents(
        date,
        timezone ?? getSystemTimezone()
    );

    // Keep the rest of the existing implementation.

    const {
        year,
        month,
        day,
        weekday,
        hour,
        minute,
        second,
        millisecond
    } = c;

    const hour12 = hour % 12 || 12;

    const tokens: Record<string, () => string> = {
        YYYY: () => year < 0
            ? `-${pad(Math.abs(year), 4)}`
            : pad(year, 4),

        YY: () => pad(((year % 100) + 100) % 100),

        MMMM: () => localizedName(date, locale, {
            month: "long"
        }),

        MMM: () => localizedName(date, locale, {
            month: "short"
        }),

        MM: () => pad(month),
        M: () => String(month),

        DD: () => pad(day),
        D: () => String(day),

        dddd: () => localizedName(date, locale, {
            weekday: "long"
        }),

        ddd: () => localizedName(date, locale, {
            weekday: "short"
        }),

        d: () => String(weekday),

        HH: () => pad(hour),
        H: () => String(hour),

        hh: () => pad(hour12),
        h: () => String(hour12),

        mm: () => pad(minute),
        m: () => String(minute),

        ss: () => pad(second),
        s: () => String(second),

        SSS: () => pad(millisecond, 3),

        A: () => hour < 12 ? "AM" : "PM",
        a: () => hour < 12 ? "am" : "pm",

        Z: () => formatOffset(date, ":", timezone),

        ZZ: () => formatOffset(date, "", timezone),

        z: () => getTimezoneName(
            date,
            timezone ?? Intl.DateTimeFormat()
                .resolvedOptions().timeZone,
            locale,
            "short"
        ),

        zz: () => getTimezoneName(
            date,
            timezone ?? Intl.DateTimeFormat()
                .resolvedOptions().timeZone,
            locale,
            "long"
        ),

        VV: () => timezone ??
            Intl.DateTimeFormat()
                .resolvedOptions().timeZone
    };

    return pattern.replace(
        TOKEN_PATTERN,
        (match: string, literal?: string) => {
            if (literal !== undefined) {
                return literal;
            }

            return tokens[match]?.() ?? match;
        }
    );
}
