
import type { DateUnit, ISOWeek } from "./types";
import { addDate } from "./manipulate";

const DAY_MS = 86_400_000;

function validate(date: Date): Date {
    if (!Number.isFinite(date.getTime())) {
        throw new RangeError("Invalid date");
    }

    return date;
}

function calendarUTC(input: Date): Date {
    validate(input);

    const date = new Date(0);

    date.setUTCFullYear(
        input.getFullYear(),
        input.getMonth(),
        input.getDate()
    );

    return date;
}

export function isLeapYear(year: number): boolean {
    if (!Number.isSafeInteger(year)) {
        throw new RangeError("Invalid year");
    }

    return (
        year % 4 === 0 &&
        (year % 100 !== 0 || year % 400 === 0)
    );
}

export function daysInYear(year: number): number {
    return isLeapYear(year) ? 366 : 365;
}

export function dayOfYear(date: Date): number {
    const current = calendarUTC(date);
    const start = new Date(0);

    start.setUTCFullYear(
        date.getFullYear(),
        0,
        1
    );

    return (
        (current.getTime() - start.getTime()) /
        DAY_MS
    ) + 1;
}

export function quarterOfYear(date: Date): number {
    validate(date);

    return Math.floor(date.getMonth() / 3) + 1;
}

export function getISOWeek(input: Date): ISOWeek {
    const date = calendarUTC(input);

    // ISO weeks begin on Monday.
    // The Thursday determines the ISO week year.
    const weekday = date.getUTCDay() || 7;

    date.setUTCDate(
        date.getUTCDate() + 4 - weekday
    );

    const year = date.getUTCFullYear();

    const yearStart = new Date(0);
    yearStart.setUTCFullYear(year, 0, 1);

    const week = Math.ceil(
        (
            (date.getTime() - yearStart.getTime()) /
            DAY_MS + 1
        ) / 7
    );

    return { week, year };
}

export function startOf(
    input: Date,
    unit: DateUnit
): Date {
    const date = validate(
        new Date(input.getTime())
    );

    switch (unit) {
        case "year":
            date.setMonth(0, 1);
            date.setHours(0, 0, 0, 0);
            break;

        case "quarter":
            date.setMonth(
                Math.floor(date.getMonth() / 3) * 3,
                1
            );
            date.setHours(0, 0, 0, 0);
            break;

        case "month":
            date.setDate(1);
            date.setHours(0, 0, 0, 0);
            break;

        case "week": {
            const weekday = date.getDay() || 7;

            date.setDate(
                date.getDate() - weekday + 1
            );

            date.setHours(0, 0, 0, 0);
            break;
        }

        case "day":
            date.setHours(0, 0, 0, 0);
            break;

        case "hour":
            date.setTime(
                date.getTime() -
                date.getMinutes() * 60_000 -
                date.getSeconds() * 1_000 -
                date.getMilliseconds()
            );
            break;

        case "minute":
            date.setTime(
                date.getTime() -
                date.getSeconds() * 1_000 -
                date.getMilliseconds()
            );
            break;

        case "second":
            date.setTime(
                date.getTime() -
                date.getMilliseconds()
            );
            break;

        case "millisecond":
            break;

        default:
            throw new RangeError(
                `Unsupported date unit: ${unit}`
            );
    }

    return validate(date);
}

export function endOf(
    input: Date,
    unit: DateUnit
): Date {
    const start = startOf(input, unit);

    let next: Date;

    switch (unit) {
        case "year":
            next = addDate(start, { years: 1 });
            break;

        case "quarter":
            next = addDate(start, { months: 3 });
            break;

        case "month":
            next = addDate(start, { months: 1 });
            break;

        case "week":
            next = addDate(start, { weeks: 1 });
            break;

        case "day":
            next = addDate(start, { days: 1 });
            break;

        case "hour":
            next = addDate(start, { hours: 1 });
            break;

        case "minute":
            next = addDate(start, { minutes: 1 });
            break;

        case "second":
            next = addDate(start, { seconds: 1 });
            break;

        case "millisecond":
            return start;

        default:
            throw new RangeError(
                `Unsupported date unit: ${unit}`
            );
    }

    // The final millisecond before the next period.
    return validate(
        new Date(next.getTime() - 1)
    );
}
