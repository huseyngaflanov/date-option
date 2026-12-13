import { DateOption } from "./DateOption";
export { formatDate } from "./format";

import type {
    DateInput,
    DateOptions
} from "./types";

export { DateOption };

export type {
    DateInput,
    DateOptions,
    DateUnit,
    Duration,
    DateComponents
} from "./types";

export function date(
    input?: DateInput | DateOption,
    options?: DateOptions
): DateOption {
    return new DateOption(input, options);
}

export default date;

export type { DateSet } from "./types";

export {
    addDate,
    subtractDate,
    setDate,
    daysInMonth
} from "./manipulate";

export type {
    ComparisonResult,
    Inclusivity,
    BetweenOptions
} from "./types";

export {
    compareDates,
    isBetweenDates,
    isWeekend,
    isWeekday
} from "./compare";

export type { ISOWeek } from "./types";

export {
    startOf,
    endOf,
    isLeapYear,
    daysInYear,
    dayOfYear,
    quarterOfYear,
    getISOWeek
} from "./calendar";

export type {
    DiffOptions,
    FullDuration
} from "./types";

export {
    diffDates,
    durationBetween
} from "./duration";

import { DateRange } from "./DateRange";
import type { RangeOptions } from "./types";

export { DateRange };

export type {
    RangeOptions,
    RangeIterationOptions,
    RangeArrayOptions
} from "./types";

export function range(
    start: DateInput | DateOption,
    end: DateInput | DateOption,
    options?: RangeOptions
): DateRange {
    return new DateRange(start, end, options);
}

export type {
    RelativeTimeUnit,
    RelativeOptions,
    DurationFormatOptions
} from "./types";

export {
    formatRelative,
    formatDuration
} from "./relative";

export {
    getSystemTimezone,
    normalizeTimezone,
    isValidTimezone,
    getZonedComponents,
    getTimezoneOffset,
    getTimezoneName,
    clearTimezoneCache
} from "./timezone";

export type {
    Disambiguation,
    ZonedOptions
} from "./types";

export {
    addZoned,
    subtractZoned,
    setZoned,
    startOfZoned,
    endOfZoned,
    compareZoned
} from "./zoned";

export { parseDate } from "./parse";