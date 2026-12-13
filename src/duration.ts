
import type {
    DateUnit,
    DiffOptions,
    FullDuration,
    Duration
} from "./types";

import { addDate } from "./manipulate";
import { addZoned } from "./zoned";
import { toWallDate } from "./timezone";

const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;

function validate(date: Date): void {
    if (!Number.isFinite(date.getTime())) {
        throw new RangeError("Invalid date");
    }
}

function wholeMonths(
    start: Date,
    end: Date,
    timezone?: string
): number {
    const a = calendarView(start, timezone);
    const b = calendarView(end, timezone);

    const startYear = timezone === undefined
        ? a.getFullYear()
        : a.getUTCFullYear();

    const endYear = timezone === undefined
        ? b.getFullYear()
        : b.getUTCFullYear();

    const startMonth = timezone === undefined
        ? a.getMonth()
        : a.getUTCMonth();

    const endMonth = timezone === undefined
        ? b.getMonth()
        : b.getUTCMonth();

    let months =
        (endYear - startYear) * 12 +
        endMonth - startMonth;

    const candidate = calendarAdd(
        start,
        { months },
        timezone
    );

    if (candidate.getTime() > end.getTime()) {
        months--;
    }

    return months;
}

function monthDifference(
    a: Date,
    b: Date,
    timezone?: string
): number {
    if (a.getTime() === b.getTime()) {
        return 0;
    }

    if (a.getTime() < b.getTime()) {
        return -monthDifference(
            b,
            a,
            timezone
        );
    }

    const months = wholeMonths(
        b,
        a,
        timezone
    );

    const anchor = calendarAdd(
        b,
        { months },
        timezone
    );

    const remaining =
        a.getTime() - anchor.getTime();

    if (remaining === 0) {
        return months;
    }

    const next = calendarAdd(
        b,
        { months: months + 1 },
        timezone
    );

    const interval =
        next.getTime() - anchor.getTime();

    return months + remaining / interval;
}

export function diffDates(
    a: Date,
    b: Date,
    unit: DateUnit = "millisecond",
    options: DiffOptions = {}
): number {
    validate(a);
    validate(b);

    const elapsed = a.getTime() - b.getTime();

    let result: number;

    switch (unit) {
        case "millisecond":
            result = elapsed;
            break;

        case "second":
            result = elapsed / SECOND;
            break;

        case "minute":
            result = elapsed / MINUTE;
            break;

        case "hour":
            result = elapsed / HOUR;
            break;

        case "day":
            result = elapsed / DAY;
            break;

        case "week":
            result = elapsed / WEEK;
            break;

        case "month":
            result = monthDifference(
                a, b, options.timezone
            );
            break;

        case "quarter":
            result = monthDifference(
                a, b, options.timezone
            ) / 3;
            break;

        case "year":
            result = monthDifference(
                a, b, options.timezone
            ) / 12;
            break;

        default:
            throw new RangeError(
                `Unsupported date unit: ${unit}`
            );
    }

    const value = options.fractional
        ? result
        : Math.trunc(result);

    return value === 0 ? 0 : value;
}

function calendarDayIndex(
    date: Date,
    timezone?: string
): number {
    if (timezone !== undefined) {
        const wall = toWallDate(date, timezone);

        wall.setUTCHours(0, 0, 0, 0);

        return wall.getTime() / DAY;
    }

    const utc = new Date(0);

    utc.setUTCFullYear(
        date.getFullYear(),
        date.getMonth(),
        date.getDate()
    );

    return utc.getTime() / DAY;
}


export function durationBetween(
    start: Date,
    end: Date,
    timezone?: string
): FullDuration {
    validate(start);
    validate(end);

    const sign =
        end.getTime() >= start.getTime()
            ? 1
            : -1;

    const earlier = sign === 1 ? start : end;
    const later = sign === 1 ? end : start;

    const totalMonths = wholeMonths(
        earlier,
        later,
        timezone
    );

    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;

    let cursor = calendarAdd(
        earlier,
        { years, months },
        timezone
    );

    let days =
        calendarDayIndex(later, timezone) -
        calendarDayIndex(cursor, timezone);

    while (
        days > 0 &&
        calendarAdd(
            cursor,
            { days },
            timezone
        ).getTime() > later.getTime()
        ) {
        days--;
    }

    cursor = calendarAdd(
        cursor,
        { days },
        timezone
    );

    let remaining =
        later.getTime() - cursor.getTime();

    const hours = Math.floor(remaining / HOUR);
    remaining %= HOUR;

    const minutes = Math.floor(remaining / MINUTE);
    remaining %= MINUTE;

    const seconds = Math.floor(remaining / SECOND);
    const milliseconds = remaining % SECOND;

    const signed = (value: number): number =>
        value === 0 ? 0 : value * sign;

    return {
        years: signed(years),
        months: signed(months),
        weeks: 0,
        days: signed(days),
        hours: signed(hours),
        minutes: signed(minutes),
        seconds: signed(seconds),
        milliseconds: signed(milliseconds)
    };
}

function calendarAdd(
    date: Date,
    duration: Duration,
    timezone?: string
): Date {
    return timezone === undefined
        ? addDate(date, duration)
        : addZoned(date, duration, timezone);
}

function calendarView(
    date: Date,
    timezone?: string
): Date {
    return timezone === undefined
        ? date
        : toWallDate(date, timezone);
}