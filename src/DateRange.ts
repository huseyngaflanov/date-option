
import { DateOption } from "./DateOption";

import type {
    DateInput,
    DateUnit,
    Duration,
    FullDuration,
    DiffOptions,
    RangeOptions,
    RangeIterationOptions,
    RangeArrayOptions
} from "./types";

export class DateRange implements Iterable<DateOption> {
    private readonly startDate: DateOption;
    private readonly endDate: DateOption;

    constructor(
        start: DateInput | DateOption,
        end: DateInput | DateOption,
        options: RangeOptions = {}
    ) {
        this.startDate = new DateOption(start, options);
        this.endDate = new DateOption(end, {
            locale: this.startDate.getLocale(),
            timezone: this.startDate.getTimezone()
        });

        if (this.startDate.isAfter(this.endDate)) {
            throw new RangeError(
                "Range start must not be after range end"
            );
        }
    }

    // Boundaries

    get start(): DateOption {
        return this.startDate.clone();
    }

    get end(): DateOption {
        return this.endDate.clone();
    }

    // Range length

    diff(
        unit: DateUnit = "millisecond",
        options: DiffOptions = {}
    ): number {
        return this.endDate.diff(
            this.startDate,
            unit,
            options
        );
    }

    duration(): FullDuration {
        return this.startDate.durationUntil(
            this.endDate
        );
    }

    // Predicates

    contains(
        input: DateInput | DateOption
    ): boolean {
        const d = new DateOption(input);

        return (
            d.isSameOrAfter(this.startDate) &&
            d.isSameOrBefore(this.endDate)
        );
    }

    containsRange(other: DateRange): boolean {
        return (
            this.contains(other.startDate) &&
            this.contains(other.endDate)
        );
    }

    overlaps(other: DateRange): boolean {
        return (
            this.startDate.isSameOrBefore(
                other.endDate
            ) &&
            this.endDate.isSameOrAfter(
                other.startDate
            )
        );
    }

    isSame(other: DateRange): boolean {
        return (
            this.startDate.isSame(other.startDate) &&
            this.endDate.isSame(other.endDate)
        );
    }

    // Range operations

    intersection(
        other: DateRange
    ): DateRange | null {
        if (!this.overlaps(other)) {
            return null;
        }

        const start = this.startDate.isAfter(
            other.startDate
        )
            ? this.startDate
            : other.startDate;

        const end = this.endDate.isBefore(
            other.endDate
        )
            ? this.endDate
            : other.endDate;

        return new DateRange(start, end, {
            locale: this.startDate.getLocale(),
            timezone: this.startDate.getTimezone()
        });
    }

    union(
        other: DateRange
    ): DateRange | null {
        if (!this.overlaps(other)) {
            return null;
        }

        const start = this.startDate.isBefore(
            other.startDate
        )
            ? this.startDate
            : other.startDate;

        const end = this.endDate.isAfter(
            other.endDate
        )
            ? this.endDate
            : other.endDate;

        return new DateRange(start, end, {
            locale: this.startDate.getLocale(),
            timezone: this.startDate.getTimezone()
        });
    }

    // Iteration

    *iterate(
        step: Duration = { days: 1 },
        options: RangeIterationOptions = {}
    ): Generator<DateOption, void, unknown> {
        const { includeEnd = true } = options;

        const units = [
            step.years,
            step.months,
            step.weeks,
            step.days,
            step.hours,
            step.minutes,
            step.seconds,
            step.milliseconds
        ].map(value => value ?? 0);

        if (
            units.some(value =>
                !Number.isSafeInteger(value) ||
                value < 0
            ) ||
            units.every(value => value === 0)
        ) {
            throw new RangeError(
                "Range step must contain positive integers"
            );
        }

        let current = this.startDate.clone();

        while (
            current.isBefore(this.endDate) ||
            (
                includeEnd &&
                current.isSame(this.endDate)
            )
        ) {
            yield current.clone();

            if (current.isSame(this.endDate)) {
                break;
            }

            const next = current.add(step);

            if (!next.isAfter(current)) {
                throw new RangeError(
                    "Range step must advance time"
                );
            }

            current = next;
        }
    }

    [Symbol.iterator](): Generator<
        DateOption,
        void,
        unknown
    > {
        return this.iterate();
    }

    toArray(
        step: Duration = { days: 1 },
        options: RangeArrayOptions = {}
    ): DateOption[] {
        const {
            limit = 10_000,
            includeEnd = true
        } = options;

        if (
            !Number.isSafeInteger(limit) ||
            limit < 1
        ) {
            throw new RangeError(
                "Range limit must be a positive integer"
            );
        }

        const result: DateOption[] = [];

        for (const d of this.iterate(
            step,
            { includeEnd }
        )) {
            if (result.length >= limit) {
                throw new RangeError(
                    `Range exceeds limit of ${limit} dates`
                );
            }

            result.push(d);
        }

        return result;
    }

    // Conversion

    clone(): DateRange {
        return new DateRange(
            this.startDate,
            this.endDate
        );
    }

    toObject(): {
        start: DateOption;
        end: DateOption;
    } {
        return {
            start: this.start,
            end: this.end
        };
    }

    toJSON(): {
        start: string;
        end: string;
    } {
        return {
            start: this.startDate.toISOString(),
            end: this.endDate.toISOString()
        };
    }

    toString(): string {
        return (
            this.startDate.toISOString() +
            "/" +
            this.endDate.toISOString()
        );
    }
}
