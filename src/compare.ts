import type {
    DateUnit,
    ComparisonResult,
    BetweenOptions
} from "./types";

function validate(date: Date): void {
    if (!Number.isFinite(date.getTime())) {
        throw new RangeError("Invalid date");
    }
}

function calendarDay(date: Date): number {
    const utc = new Date(0);

    utc.setUTCFullYear(
        date.getFullYear(),
        date.getMonth(),
        date.getDate()
    );

    return utc.getTime() / 86_400_000;
}

function precisionValue(
    date: Date,
    unit: DateUnit
): number {
    const year = date.getFullYear();
    const month = date.getMonth();

    switch (unit) {
        case "year":
            return year;

        case "quarter":
            return year * 4 + Math.floor(month / 3);

        case "month":
            return year * 12 + month;

        case "week": {
            const day = calendarDay(date);

            // Monday-based calendar weeks
            return Math.floor((day + 3) / 7);
        }

        case "day":
            return calendarDay(date);

        case "hour":
            return Math.floor(
                date.getTime() / 3_600_000
            );

        case "minute":
            return Math.floor(
                date.getTime() / 60_000
            );

        case "second":
            return Math.floor(
                date.getTime() / 1_000
            );

        case "millisecond":
            return date.getTime();

        default:
            throw new RangeError(
                `Unsupported date unit: ${unit}`
            );
    }
}

export function compareDates(
    a: Date,
    b: Date,
    unit: DateUnit = "millisecond"
): ComparisonResult {
    validate(a);
    validate(b);

    const first = precisionValue(a, unit);
    const second = precisionValue(b, unit);

    if (first < second) return -1;
    if (first > second) return 1;

    return 0;
}

export function isBetweenDates(
    date: Date,
    start: Date,
    end: Date,
    options: BetweenOptions = {}
): boolean {
    const {
        unit = "millisecond",
        inclusivity = "()"
    } = options;

    if (
        inclusivity !== "()" &&
        inclusivity !== "[]" &&
        inclusivity !== "[)" &&
        inclusivity !== "(]"
    ) {
        throw new RangeError(
            "Invalid range inclusivity"
        );
    }

    if (compareDates(start, end) === 1) {
        throw new RangeError(
            "Range start must not be after range end"
        );
    }

    const lower = compareDates(date, start, unit);
    const upper = compareDates(date, end, unit);

    const includeStart = inclusivity[0] === "[";
    const includeEnd = inclusivity[1] === "]";

    return (
        (includeStart ? lower >= 0 : lower > 0) &&
        (includeEnd ? upper <= 0 : upper < 0)
    );
}

export function isWeekend(date: Date): boolean {
    validate(date);

    const day = date.getDay();

    return day === 0 || day === 6;
}

export function isWeekday(date: Date): boolean {
    return !isWeekend(date);
}
