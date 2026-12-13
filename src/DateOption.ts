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
    DurationFormatOptions,
    ZonedOptions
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
    isValidTimezone,
    toWallDate
} from "./timezone";
import {
    addZoned,
    subtractZoned,
    setZoned,
    startOfZoned,
    endOfZoned,
    compareZoned
} from "./zoned";
import { parseDate } from "./parse";

export class DateOption {
    private readonly date: Date;
    private readonly localeName: string;
    private readonly timezoneName: string;
    private cachedComponents?: DateComponents;


    constructor(
        input: DateInput | DateOption = new Date(),
        options: DateOptions = {}
    ) {
        const timezone = options.timezone ??
            (input instanceof DateOption
                ? input.timezoneName
                : undefined);

        this.timezoneName = timezone === undefined
            ? getSystemTimezone()
            : normalizeTimezone(timezone);

        this.localeName = options.locale ??
            (input instanceof DateOption
                ? input.localeName
                : "en-US");

        this.date = input instanceof DateOption
            ? input.toDate()
            : parseDate(
                input,
                timezone === undefined
                    ? undefined
                    : this.timezoneName,
                options.disambiguation
            );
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
            this.timezoneName,
            this.components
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

    private withDate(input: Date): DateOption {
        return new DateOption(input, {
            locale: this.localeName,
            timezone: this.timezoneName
        });
    }

    add(
        duration: Duration,
        options: ZonedOptions = {}
    ): DateOption {
        return this.withDate(
            addZoned(
                this.date,
                duration,
                this.timezoneName,
                options
            )
        );
    }

    subtract(
        duration: Duration,
        options: ZonedOptions = {}
    ): DateOption {
        return this.withDate(
            subtractZoned(
                this.date,
                duration,
                this.timezoneName,
                options
            )
        );
    }

    set(
        values: DateSet,
        options: ZonedOptions = {}
    ): DateOption {
        return this.withDate(
            setZoned(
                this.date,
                values,
                this.timezoneName,
                options
            )
        );
    }

    // Comparisons

    compare(
        input: DateInput | DateOption,
        unit: DateUnit = "millisecond"
    ): ComparisonResult {
        const other = this.unwrap(input);

        if (unit === "millisecond") {
            const a = this.date.getTime();
            const b = other.getTime();

            return a < b ? -1 : a > b ? 1 : 0;
        }

        return compareZoned(
            this.date,
            other,
            unit,
            this.timezoneName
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
        const a = new DateOption(start);
        const b = new DateOption(end);

        if (a.getTime() > b.getTime()) {
            throw new RangeError(
                "Invalid range boundaries"
            );
        }

        const {
            unit = "millisecond",
            inclusivity = "()"
        } = options;

        if (
            !["()", "[]", "[)", "(]"]
                .includes(inclusivity)
        ) {
            throw new RangeError(
                "Invalid inclusivity"
            );
        }

        const left = this.compare(a, unit);
        const right = this.compare(b, unit);

        return (
            (inclusivity[0] === "["
                ? left >= 0
                : left > 0) &&
            (inclusivity[1] === "]"
                ? right <= 0
                : right < 0)
        );
    }

    isToday(): boolean {
        return this.isSame(new Date(), "day");
    }

    isWeekend(): boolean {
        return this.weekday === 0 ||
            this.weekday === 6;
    }

    isWeekday(): boolean {
        return !this.isWeekend();
    }

    isTomorrow(): boolean {
        return this.isSame(
            DateOption.now()
                .tz(this.timezoneName)
                .add({ days: 1 }),
            "day"
        );
    }

    isYesterday(): boolean {
        return this.isSame(
            DateOption.now()
                .tz(this.timezoneName)
                .subtract({ days: 1 }),
            "day"
        );
    }

    isPast(): boolean {
        return this.getTime() < Date.now();
    }

    isFuture(): boolean {
        return this.getTime() > Date.now();
    }

    // Calendar events

    startOf(unit: DateUnit): DateOption {
        return this.withDate(
            startOfZoned(
                this.date,
                unit,
                this.timezoneName
            )
        );
    }

    endOf(unit: DateUnit): DateOption {
        return this.withDate(
            endOfZoned(
                this.date,
                unit,
                this.timezoneName
            )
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
        const wall = toWallDate(
            this.date,
            this.timezoneName
        );

        wall.setUTCHours(0, 0, 0, 0);

        const beginning = new Date(wall);
        beginning.setUTCMonth(0, 1);

        return (
            wall.getTime() - beginning.getTime()
        ) / 86_400_000 + 1;
    }

    quarter(): number {
        return Math.ceil(this.month / 3);
    }

    weekOfYear(): number {
        return this.getZonedISOWeek().week;
    }

    weekYear(): number {
        return this.getZonedISOWeek().year;
    }

    // Duration and difference

    diff(
        input: DateInput | DateOption,
        unit: DateUnit = "millisecond",
        options: DiffOptions = {}
    ): number {
        const other = this.unwrap(input);

        if (unit === "millisecond") {
            return this.date.getTime() -
                other.getTime();
        }

        return diffDates(
            this.date,
            other,
            unit,
            {
                timezone: this.timezoneName,
                ...options
            }
        );
    }

    durationSince(
        input: DateInput | DateOption
    ): FullDuration {
        return durationBetween(
            this.unwrap(input),
            this.date,
            this.timezoneName
        );
    }

    durationUntil(
        input: DateInput | DateOption
    ): FullDuration {
        return durationBetween(
            this.date,
            this.unwrap(input),
            this.timezoneName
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
            this.unwrap(input),
            {
                locale: this.localeName,
                timezone: this.timezoneName,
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

    private getZonedISOWeek(): {
        week: number;
        year: number;
    } {
        const wall = toWallDate(
            this.date,
            this.timezoneName
        );

        wall.setUTCHours(0, 0, 0, 0);

        const weekday = wall.getUTCDay() || 7;

        wall.setUTCDate(
            wall.getUTCDate() + 4 - weekday
        );

        const year = wall.getUTCFullYear();

        const beginning = new Date(0);
        beginning.setUTCFullYear(year, 0, 1);

        const week = Math.ceil(
            (
                (wall.getTime() - beginning.getTime()) /
                86_400_000 + 1
            ) / 7
        );

        return { week, year };
    }

    private unwrap(input: DateInput | DateOption): Date {
        return input instanceof DateOption
            ? input.date
            : parseDate(input);
    }

}