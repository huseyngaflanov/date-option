import type { Duration, DateSet } from "./types";

export function daysInMonth(
    year: number,
    month: number
): number {
    const date = new Date(0);

    date.setUTCFullYear(year, month, 0);

    return date.getUTCDate();
}

function integer(value: number): number {
    if (!Number.isSafeInteger(value)) {
        throw new RangeError(
            "Expected a safe integer"
        );
    }

    return value;
}

function validate(date: Date): Date {
    if (Number.isNaN(date.getTime())) {
        throw new RangeError("Invalid date");
    }

    return date;
}

function inRange(
    value: number,
    min: number,
    max: number
): number {
    integer(value);

    if (value < min || value > max) {
        throw new RangeError(
            `Expected value between ${min} and ${max}`
        );
    }

    return value;
}

export function addDate(
    input: Date,
    duration: Duration
): Date {
    const date = validate(new Date(input.getTime()));

    const {
        years = 0,
        months = 0,
        weeks = 0,
        days = 0,
        hours = 0,
        minutes = 0,
        seconds = 0,
        milliseconds = 0
    } = duration;

    for (const value of [
        years, months, weeks, days,
        hours, minutes, seconds, milliseconds
    ]) {
        integer(value);
    }

    // Calendar years and months
    const totalMonths = integer(years * 12 + months);

    if (totalMonths !== 0) {
        const originalDay = date.getDate();

        date.setDate(1);
        date.setMonth(
            date.getMonth() + totalMonths
        );

        validate(date);

        const maxDay = daysInMonth(
            date.getFullYear(),
            date.getMonth() + 1
        );

        date.setDate(
            Math.min(originalDay, maxDay)
        );
    }

    // Calendar weeks and days
    const totalDays = integer(weeks * 7 + days);

    if (totalDays !== 0) {
        date.setDate(date.getDate() + totalDays);
    }

    validate(date);

    // Exact elapsed time
    const elapsed = integer(
        hours * 3_600_000 +
        minutes * 60_000 +
        seconds * 1_000 +
        milliseconds
    );

    if (elapsed !== 0) {
        date.setTime(date.getTime() + elapsed);
    }

    return validate(date);
}

export function subtractDate(
    input: Date,
    duration: Duration
): Date {
    return addDate(input, {
        years: -(duration.years ?? 0),
        months: -(duration.months ?? 0),
        weeks: -(duration.weeks ?? 0),
        days: -(duration.days ?? 0),
        hours: -(duration.hours ?? 0),
        minutes: -(duration.minutes ?? 0),
        seconds: -(duration.seconds ?? 0),
        milliseconds: -(duration.milliseconds ?? 0)
    });
}

export function setDate(
    input: Date,
    values: DateSet
): Date {
    const date = validate(new Date(input.getTime()));

    const year = integer(
        values.year ?? date.getFullYear()
    );

    const month = inRange(
        values.month ?? date.getMonth() + 1,
        1,
        12
    );

    const maxDay = daysInMonth(year, month);

    const day = values.day === undefined
        ? Math.min(date.getDate(), maxDay)
        : inRange(values.day, 1, maxDay);

    const hour = inRange(
        values.hour ?? date.getHours(), 0, 23
    );

    const minute = inRange(
        values.minute ?? date.getMinutes(), 0, 59
    );

    const second = inRange(
        values.second ?? date.getSeconds(), 0, 59
    );

    const millisecond = inRange(
        values.millisecond ?? date.getMilliseconds(),
        0,
        999
    );

    if (
        year === date.getFullYear() &&
        month === date.getMonth() + 1 &&
        day === date.getDate() &&
        hour === date.getHours() &&
        minute === date.getMinutes() &&
        second === date.getSeconds() &&
        millisecond === date.getMilliseconds()
    ) {
        return date;
    }

    date.setFullYear(year, month - 1, day);
    date.setHours(hour, minute, second, millisecond);

    return validate(date);
}
