
import type {
    DateUnit,
    DiffOptions,
    FullDuration
} from "./types";

import { addDate } from "./manipulate";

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
    end: Date
): number {
    let months =
        (end.getFullYear() - start.getFullYear()) * 12 +
        end.getMonth() -
        start.getMonth();

    const candidate = addDate(start, { months });

    if (candidate.getTime() > end.getTime()) {
        months--;
    }

    return months;
}

function monthDifference(a: Date, b: Date): number {
    if (a.getTime() === b.getTime()) {
        return 0;
    }

    if (a.getTime() < b.getTime()) {
        return -monthDifference(b, a);
    }

    const months = wholeMonths(b, a);

    const anchor = addDate(b, { months });

    const remaining =
        a.getTime() - anchor.getTime();

    if (remaining === 0) {
        return months;
    }

    const next = addDate(b, {
        months: months + 1
    });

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
            result = monthDifference(a, b);
            break;

        case "quarter":
            result = monthDifference(a, b) / 3;
            break;

        case "year":
            result = monthDifference(a, b) / 12;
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

function calendarDayIndex(date: Date): number {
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
    end: Date
): FullDuration {
    validate(start);
    validate(end);

    const sign =
        end.getTime() >= start.getTime() ? 1 : -1;

    const earlier = sign === 1 ? start : end;
    const later = sign === 1 ? end : start;

    const totalMonths = wholeMonths(earlier, later);

    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;

    let cursor = addDate(earlier, {
        years,
        months
    });

    let days =
        calendarDayIndex(later) -
        calendarDayIndex(cursor);

    if (
        addDate(cursor, { days }).getTime() >
        later.getTime()
    ) {
        days--;
    }

    cursor = addDate(cursor, { days });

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
