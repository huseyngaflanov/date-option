
import type {
    DateUnit,
    DateSet,
    Duration,
    ZonedOptions,
    ComparisonResult
} from "./types";

import {
    daysInMonth,
    addDate,
    setDate
} from "./manipulate";

import {
    toWallDate,
    fromWallDate,
    getSystemTimezone
} from "./timezone";

const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;

function integer(value: number): number {
    if (!Number.isSafeInteger(value)) {
        throw new RangeError(
            "Expected a safe integer"
        );
    }

    return value;
}

function bounded(
    value: number,
    min: number,
    max: number
): number {
    integer(value);

    if (value < min || value > max) {
        throw new RangeError(
            "Date component out of range"
        );
    }

    return value;
}

function validate(date: Date): Date {
    if (!Number.isFinite(date.getTime())) {
        throw new RangeError("Invalid date");
    }

    return date;
}

// Calendar manipulation

export function addZoned(
    input: Date,
    duration: Duration,
    timezone: string,
    options: ZonedOptions = {}
): Date {
    if (
        timezone === getSystemTimezone() &&
        (options.disambiguation ?? "compatible") === "compatible"
    ) {
        return addDate(input, duration);
    }

    const years = integer(duration.years ?? 0);
    const months = integer(duration.months ?? 0);
    const weeks = integer(duration.weeks ?? 0);
    const days = integer(duration.days ?? 0);
    const hours = integer(duration.hours ?? 0);
    const minutes = integer(duration.minutes ?? 0);
    const seconds = integer(duration.seconds ?? 0);
    const milliseconds = integer(
        duration.milliseconds ?? 0
    );

    const totalMonths = integer(
        years * 12 + months
    );

    const totalDays = integer(
        weeks * 7 + days
    );

    let cursor = new Date(input.getTime());

    if (totalMonths !== 0 || totalDays !== 0) {
        const wall = toWallDate(
            cursor,
            timezone
        );

        if (totalMonths !== 0) {
            const originalDay = wall.getUTCDate();

            wall.setUTCDate(1);

            wall.setUTCMonth(
                wall.getUTCMonth() + totalMonths
            );

            validate(wall);

            wall.setUTCDate(
                Math.min(
                    originalDay,
                    daysInMonth(
                        wall.getUTCFullYear(),
                        wall.getUTCMonth() + 1
                    )
                )
            );
        }

        if (totalDays !== 0) {
            wall.setUTCDate(
                wall.getUTCDate() + totalDays
            );
        }

        cursor = fromWallDate(
            wall,
            timezone,
            options.disambiguation
        );
    }

    const elapsed = integer(
        hours * HOUR +
        minutes * MINUTE +
        seconds * SECOND +
        milliseconds
    );

    return validate(
        new Date(cursor.getTime() + elapsed)
    );
}

export function subtractZoned(
    input: Date,
    duration: Duration,
    timezone: string,
    options: ZonedOptions = {}
): Date {
    const negative = Object.fromEntries(
        Object.entries(duration).map(
            ([key, value]) => [key, -value]
        )
    ) as Duration;

    return addZoned(
        input,
        negative,
        timezone,
        options
    );
}

export function setZoned(
    input: Date,
    values: DateSet,
    timezone: string,
    options: ZonedOptions = {}
): Date {
    if (
        timezone === getSystemTimezone() &&
        (options.disambiguation ?? "compatible") === "compatible"
    ) {
        return setDate(input, values);
    }

    const wall = toWallDate(input, timezone);

    const year = integer(
        values.year ?? wall.getUTCFullYear()
    );

    const month = bounded(
        values.month ?? wall.getUTCMonth() + 1,
        1,
        12
    );

    const maximum = daysInMonth(year, month);

    const day = values.day === undefined
        ? Math.min(wall.getUTCDate(), maximum)
        : bounded(values.day, 1, maximum);

    const hour = bounded(
        values.hour ?? wall.getUTCHours(),
        0,
        23
    );

    const minute = bounded(
        values.minute ?? wall.getUTCMinutes(),
        0,
        59
    );

    const second = bounded(
        values.second ?? wall.getUTCSeconds(),
        0,
        59
    );

    const millisecond = bounded(
        values.millisecond ??
        wall.getUTCMilliseconds(),
        0,
        999
    );

    wall.setUTCFullYear(
        year,
        month - 1,
        day
    );

    wall.setUTCHours(
        hour,
        minute,
        second,
        millisecond
    );

    // Preserve the original instant when no
    // calendar components actually change.
    if (
        wall.getTime() ===
        toWallDate(input, timezone).getTime()
    ) {
        return new Date(input.getTime());
    }

    return fromWallDate(
        wall,
        timezone,
        options.disambiguation
    );
}

// Calendar boundaries

export function startOfZoned(
    input: Date,
    unit: DateUnit,
    timezone: string
): Date {
    if (unit === "millisecond") {
        return new Date(input.getTime());
    }

    const wall = toWallDate(input, timezone);

    switch (unit) {
        case "year":
            wall.setUTCMonth(0, 1);
            break;

        case "quarter":
            wall.setUTCMonth(
                Math.floor(
                    wall.getUTCMonth() / 3
                ) * 3,
                1
            );
            break;

        case "month":
            wall.setUTCDate(1);
            break;

        case "week":
            wall.setUTCDate(
                wall.getUTCDate() -
                (wall.getUTCDay() + 6) % 7
            );
            break;

        case "day":
            break;

        case "hour":
            return new Date(
                input.getTime() -
                wall.getUTCMinutes() * MINUTE -
                wall.getUTCSeconds() * SECOND -
                wall.getUTCMilliseconds()
            );

        case "minute":
            return new Date(
                input.getTime() -
                wall.getUTCSeconds() * SECOND -
                wall.getUTCMilliseconds()
            );

        case "second":
            return new Date(
                input.getTime() -
                wall.getUTCMilliseconds()
            );

        default:
            throw new RangeError(
                `Unsupported unit: ${unit}`
            );
    }

    wall.setUTCHours(0, 0, 0, 0);

    return fromWallDate(wall, timezone);
}

export function endOfZoned(
    input: Date,
    unit: DateUnit,
    timezone: string
): Date {
    if (unit === "millisecond") {
        return new Date(input.getTime());
    }

    const start = startOfZoned(
        input,
        unit,
        timezone
    );

    const wall = toWallDate(start, timezone);

    switch (unit) {
        case "year":
            wall.setUTCMonth(0, 1);
            wall.setUTCFullYear(
                wall.getUTCFullYear() + 1
            );
            break;

        case "quarter":
            wall.setUTCMonth(
                Math.floor(
                    wall.getUTCMonth() / 3
                ) * 3 + 3,
                1
            );
            break;

        case "month":
            wall.setUTCMonth(
                wall.getUTCMonth() + 1,
                1
            );
            break;

        case "week":
            wall.setUTCDate(
                wall.getUTCDate() + 7
            );
            break;

        case "day":
            wall.setUTCDate(
                wall.getUTCDate() + 1
            );
            break;

        case "hour":
            return validate(new Date(
                start.getTime() + HOUR - 1
            ));

        case "minute":
            return validate(new Date(
                start.getTime() + MINUTE - 1
            ));

        case "second":
            return validate(new Date(
                start.getTime() + SECOND - 1
            ));

        default:
            throw new RangeError(
                `Unsupported unit: ${unit}`
            );
    }

    wall.setUTCHours(0, 0, 0, 0);

    return validate(new Date(
        fromWallDate(wall, timezone)
            .getTime() - 1
    ));
}

// Comparisons

export function compareZoned(
    a: Date,
    b: Date,
    unit: DateUnit,
    timezone: string
): ComparisonResult {
    const x = startOfZoned(
        a,
        unit,
        timezone
    ).getTime();

    const y = startOfZoned(
        b,
        unit,
        timezone
    ).getTime();

    return x < y ? -1 : x > y ? 1 : 0;
}
