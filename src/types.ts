export type DateInput = Date | string | number;

export type DateUnit =
    | "year"
    | "quarter"
    | "month"
    | "week"
    | "day"
    | "hour"
    | "minute"
    | "second"
    | "millisecond";

export interface Duration {
    years?: number;
    months?: number;
    weeks?: number;
    days?: number;
    hours?: number;
    minutes?: number;
    seconds?: number;
    milliseconds?: number;
}

export interface DateOptions {
    locale?: string;
}

export interface DateComponents {
    year: number;
    month: number;
    day: number;
    weekday: number;
    hour: number;
    minute: number;
    second: number;
    millisecond: number;
}

export interface DateSet {
    year?: number;
    month?: number;
    day?: number;
    hour?: number;
    minute?: number;
    second?: number;
    millisecond?: number;
}

export type ComparisonResult = -1 | 0 | 1;

export type Inclusivity =
    | "()"
    | "[]"
    | "[)"
    | "(]";

export interface BetweenOptions {
    unit?: DateUnit;
    inclusivity?: Inclusivity;
}

export interface ISOWeek {
    week: number;
    year: number;
}

export interface DiffOptions {
    fractional?: boolean;
    timezone?: string;
}

export type FullDuration = Required<Duration>;

export interface RangeOptions extends DateOptions {}

export interface RangeIterationOptions {
    includeEnd?: boolean;
}

export interface RangeArrayOptions
    extends RangeIterationOptions {
    limit?: number;
}

export type RelativeTimeUnit =
    | "year"
    | "quarter"
    | "month"
    | "week"
    | "day"
    | "hour"
    | "minute"
    | "second";

export interface RelativeOptions {
    locale?: string;
    timezone?: string;
    unit?: RelativeTimeUnit;
    numeric?: "always" | "auto";
    style?: "long" | "short" | "narrow";
}

export interface DurationFormatOptions {
    locale?: string;
    style?: "long" | "short" | "narrow";
    maxUnits?: number;
    includeZero?: boolean;
}

export interface DateOptions {
    locale?: string;
    timezone?: string;
    disambiguation?: Disambiguation;
}

export type Disambiguation =
    | "compatible"
    | "earlier"
    | "later"
    | "reject";

export interface ZonedOptions {
    disambiguation?: Disambiguation;
}