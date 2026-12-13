import type {
    DateInput,
    DateOptions,
    DateComponents,
    Duration,
    DateSet,
    DateUnit,
    ComparisonResult,
    BetweenOptions,
    DiffOptions,
    FullDuration,
    RelativeOptions,
    DurationFormatOptions
} from "./types";
import { formatDate } from "./format";
import {
    addDate,
    subtractDate,
    setDate,
    daysInMonth
} from "./manipulate";
import {
    compareDates,
    isBetweenDates,
    isWeekend,
    isWeekday
} from "./compare";
import {
    startOf,
    endOf,
    isLeapYear,
    daysInYear,
    dayOfYear,
    quarterOfYear,
    getISOWeek
} from "./calendar";
import {
    diffDates,
    durationBetween
} from "./duration";
import {
    formatRelative,
    formatDuration
} from "./relative";
import {
    getSystemTimezone,
    normalizeTimezone,
    getZonedComponents,
    getTimezoneOffset,
    getTimezoneName,
    isValidTimezone
} from "./timezone";

export class DateOption {
    private readonly date: Date;
    private readonly localeName: string;
    private readonly timezoneName: string;
    private cachedComponents?: DateComponents;

    constructor(
        input: DateInput | DateOption = new Date(),
        options: DateOptions = {}
    ) {
        this.date = input instanceof DateOption
            ? input.toDate()
            : new Date(
                input instanceof Date
                    ? input.getTime()
                    : input
            );

        const timezone = options.timezone ??
            (input instanceof DateOption
                ? input.timezoneName
                : undefined);

        this.timezoneName = timezone === undefined
            ? getSystemTimezone()
            : normalizeTimezone(timezone);

        this.localeName = options.locale
            ?? (input instanceof DateOption
                ? input.localeName
                : "en-US");

        if (Number.isNaN(this.date.getTime())) {
            throw new RangeError("Invalid date");
        }
    }

    // Native date getters

    getTime(): number {
        return this.date.getTime();
    }

    getMilliseconds(): number {
        return this.components.millisecond;
    }

    getSeconds(): number {
        return this.components.second;
    }

    getMinutes(): number {
        return this.components.minute;
    }

    getHours(): number {
        return this.components.hour;
    }

    getDate(): number {
        return this.components.day;
    }

    getDay(): number {
        return this.components.weekday;
    }

    getMonth(): number {
        return this.components.month - 1;
    }

    getFullYear(): number {
        return this.components.year;
    }

    getTimezoneOffset(): number {
        return getTimezoneOffset(
            this.date,
            this.timezoneName
        );
    }

    // Human-friendly getters

    get year(): number {
        return this.getFullYear();
    }

    get month(): number {
        return this.getMonth() + 1;
    }

    get day(): number {
        return this.getDate();
    }

    get weekday(): number {
        return this.getDay();
    }

    get hour(): number {
        return this.getHours();
    }

    get minute(): number {
        return this.getMinutes();
    }

    get second(): number {
        return this.getSeconds();
    }

    get millisecond(): number {
        return this.getMilliseconds();
    }

    // Original formatting methods

    format(pattern = "YYYY-MM-DDTHH:mm:ssZ"): string {
        return formatDate(
            this.date,
            pattern,
            this.localeName,
            this.timezoneName
        );
    }

    getMilitaryTime(): string {
        return this.format("HH:mm");
    }

    getDayMonthYearFormat(): string {
        return this.format("D MMMM YYYY");
    }

    // Localization

    locale(locale: string): DateOption {
        return new DateOption(this, { locale });
    }

    getLocale(): string {
        return this.localeName;
    }

    // Conversion

    toDate(): Date {
        return new Date(this.date.getTime());
    }

    toISOString(): string {
        return this.date.toISOString();
    }

    toJSON(): string {
        return this.toISOString();
    }

    toString(): string {
        return this.date.toString();
    }

    valueOf(): number {
        return this.date.getTime();
    }

    toObject(): DateComponents {
        return {
            year: this.year,
            month: this.month,
            day: this.day,
            weekday: this.weekday,
            hour: this.hour,
            minute: this.minute,
            second: this.second,
            millisecond: this.millisecond
        };
    }

    // Instance operations

    clone(): DateOption {
        return new DateOption(this);
    }

    static now(): DateOption {
        return new DateOption();
    }

    static isValid(input: DateInput | DateOption): boolean {
        try {
            new DateOption(input);
            return true;
        } catch {
            return false;
        }
    }

    // Manipulations

    add(duration: Duration): DateOption {
        return new DateOption(
            addDate(this.date, duration),
            {
                locale: this.localeName,
                timezone: this.timezoneName
            }
        );
    }

    subtract(duration: Duration): DateOption {
        return new DateOption(
            subtractDate(this.date, duration),
            {
                locale: this.localeName,
                timezone: this.timezoneName
            }
        );
    }

    set(values: DateSet): DateOption {
        return new DateOption(
            setDate(this.date, values),
            {
                locale: this.localeName,
                timezone: this.timezoneName
            }
        );
    }

    // Comparisons


    compare(
        input: DateInput | DateOption,
        unit: DateUnit = "millisecond"
    ): ComparisonResult {
        return compareDates(
            this.date,
            new DateOption(input).toDate(),
            unit
        );
    }

    isBefore(
        input: DateInput | DateOption,
        unit: DateUnit = "millisecond"
    ): boolean {
        return this.compare(input, unit) === -1;
    }

    isAfter(
        input: DateInput | DateOption,
        unit: DateUnit = "millisecond"
    ): boolean {
        return this.compare(input, unit) === 1;
    }

    isSame(
        input: DateInput | DateOption,
        unit: DateUnit = "millisecond"
    ): boolean {
        return this.compare(input, unit) === 0;
    }

    isSameOrBefore(
        input: DateInput | DateOption,
        unit: DateUnit = "millisecond"
    ): boolean {
        return this.compare(input, unit) <= 0;
    }

    isSameOrAfter(
        input: DateInput | DateOption,
        unit: DateUnit = "millisecond"
    ): boolean {
        return this.compare(input, unit) >= 0;
    }

    isBetween(
        start: DateInput | DateOption,
        end: DateInput | DateOption,
        options: BetweenOptions = {}
    ): boolean {
        return isBetweenDates(
            this.date,
            new DateOption(start).toDate(),
            new DateOption(end).toDate(),
            options
        );
    }

    isToday(): boolean {
        return this.isSame(new Date(), "day");
    }

    isTomorrow(): boolean {
        return this.isSame(
            DateOption.now().add({ days: 1 }),
            "day"
        );
    }

    isYesterday(): boolean {
        return this.isSame(
            DateOption.now().subtract({ days: 1 }),
            "day"
        );
    }

    isWeekend(): boolean {
        return isWeekend(this.date);
    }

    isWeekday(): boolean {
        return isWeekday(this.date);
    }

    isPast(): boolean {
        return this.getTime() < Date.now();
    }

    isFuture(): boolean {
        return this.getTime() > Date.now();
    }

    // Calendar events

    startOf(unit: DateUnit): DateOption {
        return new DateOption(
            startOf(this.date, unit),
            {
                locale: this.localeName,
                timezone: this.timezoneName
            }
        );
    }

    endOf(unit: DateUnit): DateOption {
        return new DateOption(
            endOf(this.date, unit),
            {
                locale: this.localeName,
                timezone: this.timezoneName
            }
        );
    }

    isLeapYear(): boolean {
        return isLeapYear(this.year);
    }

    daysInYear(): number {
        return daysInYear(this.year);
    }

    daysInMonth(): number {
        return daysInMonth(this.year, this.month);
    }

    dayOfYear(): number {
        return dayOfYear(this.date);
    }

    quarter(): number {
        return quarterOfYear(this.date);
    }

    weekOfYear(): number {
        return getISOWeek(this.date).week;
    }

    weekYear(): number {
        return getISOWeek(this.date).year;
    }

    // Duration and difference

    diff(
        input: DateInput | DateOption,
        unit: DateUnit = "millisecond",
        options: DiffOptions = {}
    ): number {
        return diffDates(
            this.date,
            new DateOption(input).toDate(),
            unit,
            options
        );
    }

    durationSince(
        input: DateInput | DateOption
    ): FullDuration {
        return durationBetween(
            new DateOption(input).toDate(),
            this.date
        );
    }

    durationUntil(
        input: DateInput | DateOption
    ): FullDuration {
        return durationBetween(
            this.date,
            new DateOption(input).toDate()
        );
    }


    // Relative time

    relative(options: RelativeOptions = {}): string {
        return this.relativeTo(new Date(), options);
    }

    relativeTo(
        input: DateInput | DateOption,
        options: RelativeOptions = {}
    ): string {
        return formatRelative(
            this.date,
            new DateOption(input).toDate(),
            {
                locale: this.localeName,
                ...options
            }
        );
    }

    // Human-readable durations

    humanizeSince(
        input: DateInput | DateOption,
        options: DurationFormatOptions = {}
    ): string {
        return formatDuration(
            this.durationSince(input),
            {
                locale: this.localeName,
                ...options
            }
        );
    }

    humanizeUntil(
        input: DateInput | DateOption,
        options: DurationFormatOptions = {}
    ): string {
        return formatDuration(
            this.durationUntil(input),
            {
                locale: this.localeName,
                ...options
            }
        );
    }

    private get components(): DateComponents {
        return this.cachedComponents ??=
            getZonedComponents(
                this.date,
                this.timezoneName
            );
    }

    // Timezone

    tz(timezone: string): DateOption {
        return new DateOption(this, {
            timezone
        });
    }

    utc(): DateOption {
        return this.tz("UTC");
    }

    local(): DateOption {
        return this.tz(getSystemTimezone());
    }

    getTimezone(): string {
        return this.timezoneName;
    }

    getTimezoneName(
        style: "short" | "long" = "short"
    ): string {
        return getTimezoneName(
            this.date,
            this.timezoneName,
            this.localeName,
            style
        );
    }

    static isValidTimezone(
        timezone: string
    ): boolean {
        return isValidTimezone(timezone);
    }


}
