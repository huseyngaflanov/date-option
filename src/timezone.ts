import type {
    DateComponents,
    DateSet,
    Disambiguation
} from "./types";


let systemTimezone: string | undefined;

const timezoneCache = new Map<string, string>();

export function getSystemTimezone(): string {
    return systemTimezone ??=
        Intl.DateTimeFormat()
            .resolvedOptions()
            .timeZone;
}

export function normalizeTimezone(
    timezone: string
): string {
    const cached = timezoneCache.get(timezone);

    if (cached !== undefined) {
        return cached;
    }

    const normalized =
        new Intl.DateTimeFormat("en-US", {
            timeZone: timezone
        }).resolvedOptions().timeZone;

    if (timezoneCache.size >= 128) {
        timezoneCache.clear();
    }

    timezoneCache.set(timezone, normalized);
    timezoneCache.set(normalized, normalized);

    return normalized;
}

export function clearTimezoneCache(): void {
    systemTimezone = undefined;
    timezoneCache.clear();
    formatters.clear();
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

    // Fast path for UTC
    if (timezone === "UTC") {
        return {
            year: date.getUTCFullYear(),
            month: date.getUTCMonth() + 1,
            day: date.getUTCDate(),
            weekday: date.getUTCDay(),
            hour: date.getUTCHours(),
            minute: date.getUTCMinutes(),
            second: date.getUTCSeconds(),
            millisecond: date.getUTCMilliseconds()
        };
    }

    // Fast path for the system timezone
    if (timezone === getSystemTimezone()) {
        return {
            year: date.getFullYear(),
            month: date.getMonth() + 1,
            day: date.getDate(),
            weekday: date.getDay(),
            hour: date.getHours(),
            minute: date.getMinutes(),
            second: date.getSeconds(),
            millisecond: date.getMilliseconds()
        };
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


export function componentsToUTC(
    components: Required<DateSet>
): Date {
    const d = new Date(0);

    d.setUTCFullYear(
        components.year,
        components.month - 1,
        components.day
    );

    d.setUTCHours(
        components.hour,
        components.minute,
        components.second,
        components.millisecond
    );

    if (!Number.isFinite(d.getTime())) {
        throw new RangeError("Invalid date");
    }

    return d;
}

export function utcToComponents(
    date: Date
): Required<DateSet> {
    return {
        year: date.getUTCFullYear(),
        month: date.getUTCMonth() + 1,
        day: date.getUTCDate(),
        hour: date.getUTCHours(),
        minute: date.getUTCMinutes(),
        second: date.getUTCSeconds(),
        millisecond: date.getUTCMilliseconds()
    };
}

export function toWallDate(
    date: Date,
    timezone: string
): Date {
    if (timezone === "UTC") {
        return new Date(date.getTime());
    }

    return componentsToUTC(
        getZonedComponents(date, timezone)
    );
}

export function fromWallDate(
    wall: Date,
    timezone: string,
    disambiguation: Disambiguation = "compatible"
): Date {
    if (
        ![
            "compatible",
            "earlier",
            "later",
            "reject"
        ].includes(disambiguation)
    ) {
        throw new RangeError(
            "Invalid disambiguation"
        );
    }

    const timestamp = wall.getTime();

    if (!Number.isFinite(timestamp)) {
        throw new RangeError("Invalid date");
    }

    if (timezone === "UTC") {
        return new Date(timestamp);
    }

    const DAY = 86_400_000;

    // Collect offsets around potential transitions.
    const offsets = new Set<number>();

    for (const delta of [
        -2 * DAY,
        -DAY,
        0,
        DAY,
        2 * DAY
    ]) {
        const probe = new Date(timestamp + delta);

        if (Number.isFinite(probe.getTime())) {
            offsets.add(
                Math.round(
                    getTimezoneOffset(
                        probe,
                        timezone
                    ) * 60_000
                )
            );
        }
    }

    const candidates = [...offsets]
        .map(offset => timestamp + offset)
        .filter(value =>
            Number.isFinite(new Date(value).getTime())
        )
        .sort((a, b) => a - b);

    const exact = candidates.filter(value =>
        toWallDate(
            new Date(value),
            timezone
        ).getTime() === timestamp
    );

    if (exact.length === 1) {
        return new Date(exact[0]!);
    }

    if (disambiguation === "reject") {
        throw new RangeError(
            exact.length > 1
                ? "Ambiguous local time"
                : "Nonexistent local time"
        );
    }

    if (exact.length > 1) {
        return new Date(
            disambiguation === "later"
                ? exact[exact.length - 1]!
                : exact[0]!
        );
    }

    if (candidates.length < 2) {
        throw new RangeError(
            "Unable to resolve local time"
        );
    }

    return new Date(
        disambiguation === "earlier"
            ? candidates[0]!
            : candidates[candidates.length - 1]!
    );
}
