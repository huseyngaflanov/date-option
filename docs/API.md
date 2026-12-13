# API Reference

## Factory functions

### `date(input?, options?): DateOption`

Creates a new immutable DateOption instance.

```typescript
date(input?: DateInput | DateOption, options?: DateOptions)
```

### `range(start, end, options?): DateRange`

Creates a date interval. The start timestamp must not exceed the end timestamp.

## Types

```typescript
type DateInput = Date | string | number;

type DateUnit =
    | "year"
    | "quarter"
    | "month"
    | "week"
    | "day"
    | "hour"
    | "minute"
    | "second"
    | "millisecond";

interface DateOptions {
    locale?: string;
    timezone?: string;
    disambiguation?: Disambiguation;
}

interface Duration {
    years?: number;
    months?: number;
    weeks?: number;
    days?: number;
    hours?: number;
    minutes?: number;
    seconds?: number;
    milliseconds?: number;
}

type Disambiguation =
    | "compatible"
    | "earlier"
    | "later"
    | "reject";

type Inclusivity = "()" | "[]" | "[)" | "(]";
```

Duration fields must be safe integers. Negative values are supported.

## DateOption

### Constructor and static methods

| Method | Description |
|---|---|
| `new DateOption(input?, options?)` | Creates an instance |
| `DateOption.now()` | Returns the current date |
| `DateOption.isValid(input)` | Validates date input |
| `DateOption.isValidTimezone(zone)` | Validates timezone identifiers |

### Properties

| Property | Description |
|---|---|
| `year` | Calendar year |
| `month` | Month, 1–12 |
| `day` | Day of month |
| `weekday` | Weekday, Sunday = 0 |
| `hour` | Hour, 0–23 |
| `minute` | Minute, 0–59 |
| `second` | Second, 0–59 |
| `millisecond` | Millisecond, 0–999 |

### Native-style getters

| Method | Description |
|---|---|
| `getFullYear()` | Calendar year |
| `getMonth()` | Zero-based month |
| `getDate()` | Day of month |
| `getDay()` | Zero-based weekday |
| `getHours()` | Hour |
| `getMinutes()` | Minute |
| `getSeconds()` | Second |
| `getMilliseconds()` | Millisecond |
| `getTime()` | Unix timestamp in milliseconds |
| `getTimezoneOffset()` | UTC minus local time, in minutes |

Calendar getters respect the instance's timezone.

### Conversion and serialization

| Method | Return value |
|---|---|
| `toDate()` | Independent native Date |
| `toISOString()` | UTC ISO timestamp |
| `toJSON()` | UTC ISO timestamp |
| `toString()` | String representation |
| `toObject()` | Calendar components |
| `valueOf()` | Unix timestamp |
| `clone()` | Independent DateOption |

### Formatting

```typescript
format(pattern?: string): string
```

Default pattern:

```text
YYYY-MM-DDTHH:mm:ssZ
```

Supported tokens:

| Token | Description | Example |
|---|---|---|
| `YYYY` | Four-digit year | 2026 |
| `YY` | Two-digit year | 26 |
| `MMMM` | Full month name | December |
| `MMM` | Short month name | Dec |
| `MM` | Padded month | 01 |
| `M` | Month | 1 |
| `DD` | Padded day | 07 |
| `D` | Day | 7 |
| `dddd` | Full weekday | Monday |
| `ddd` | Short weekday | Mon |
| `d` | Weekday index | 1 |
| `HH` | Padded 24-hour time | 09 |
| `H` | 24-hour time | 9 |
| `hh` | Padded 12-hour time | 03 |
| `h` | 12-hour time | 3 |
| `mm` | Padded minutes | 05 |
| `m` | Minutes | 5 |
| `ss` | Padded seconds | 08 |
| `s` | Seconds | 8 |
| `SSS` | Milliseconds | 025 |
| `A` | Uppercase meridiem | PM |
| `a` | Lowercase meridiem | pm |
| `Z` | UTC offset | +04:00 |
| `ZZ` | Compact UTC offset | +0400 |
| `z` | Short timezone name | GMT+4 |
| `zz` | Long timezone name | Azerbaijan Standard Time |
| `VV` | Timezone identifier | Asia/Baku |

Use square brackets to escape literal text.

```typescript
date().format("YYYY-MM-DD [at] HH:mm");
```

Legacy formatting methods:

```typescript
getMilitaryTime(): string
getDayMonthYearFormat(): string
```

### Manipulation

```typescript
add(duration: Duration, options?: ZonedOptions): DateOption
subtract(duration: Duration, options?: ZonedOptions): DateOption
set(values: DateSet, options?: ZonedOptions): DateOption
```

Calendar units:

- Years
- Months
- Weeks
- Days

Elapsed units:

- Hours
- Minutes
- Seconds
- Milliseconds

Calendar units preserve local time where possible. Elapsed units represent fixed time increments.

### Comparisons

```typescript
compare(input, unit?): -1 | 0 | 1

isBefore(input, unit?): boolean
isAfter(input, unit?): boolean
isSame(input, unit?): boolean
isSameOrBefore(input, unit?): boolean
isSameOrAfter(input, unit?): boolean
```

The default comparison unit is `millisecond`.

Calendar comparisons use the calling instance's timezone.

```typescript
isBetween(start, end, options?): boolean
```

Inclusivity options:

| Value | Start | End |
|---|---|---|
| `()` | Exclusive | Exclusive |
| `[]` | Inclusive | Inclusive |
| `[)` | Inclusive | Exclusive |
| `(]` | Exclusive | Inclusive |

Default: `()`.

Additional predicates:

```typescript
isToday(): boolean
isTomorrow(): boolean
isYesterday(): boolean
isWeekend(): boolean
isWeekday(): boolean
isPast(): boolean
isFuture(): boolean
```

### Calendar methods

```typescript
startOf(unit: DateUnit): DateOption
endOf(unit: DateUnit): DateOption

isLeapYear(): boolean
daysInYear(): number
daysInMonth(): number
dayOfYear(): number

quarter(): number
weekOfYear(): number
weekYear(): number
```

Calendar weeks begin on Monday. Week numbers follow ISO week-year conventions.

### Differences and durations

```typescript
diff(input, unit?: DateUnit, options?: DiffOptions): number

durationSince(input): FullDuration
durationUntil(input): FullDuration
```

`diff()` returns the calling instance minus the input.

Options:

```typescript
interface DiffOptions {
    fractional?: boolean;
    timezone?: string;
}
```

By default, fractional differences are truncated toward zero.

Seconds, minutes, hours, days and weeks represent elapsed time. Month, quarter and year differences use calendar-based calculations.

Structured durations separate calendar units from elapsed units.

### Relative time

```typescript
relative(options?: RelativeOptions): string

relativeTo(input, options?: RelativeOptions): string

humanizeSince(input, options?: DurationFormatOptions): string

humanizeUntil(input, options?: DurationFormatOptions): string
```

Relative time options:

```typescript
interface RelativeOptions {
    locale?: string;
    timezone?: string;
    unit?: RelativeTimeUnit;
    numeric?: "always" | "auto";
    style?: "long" | "short" | "narrow";
}
```

Duration formatting options:

```typescript
interface DurationFormatOptions {
    locale?: string;
    style?: "long" | "short" | "narrow";
    maxUnits?: number;
    includeZero?: boolean;
}
```

### Locale and timezone

```typescript
locale(locale: string): DateOption
getLocale(): string

tz(timezone: string): DateOption
utc(): DateOption
local(): DateOption

getTimezone(): string
getTimezoneName(style?: "short" | "long"): string
```

Changing locale or timezone does not change the underlying timestamp.

Timezone resolution is based on the host runtime's Intl implementation.

### DST disambiguation

| Strategy | Repeated time | Nonexistent time |
|---|---|---|
| compatible | Earlier occurrence | Shift forward |
| earlier | Earlier occurrence | Shift backward |
| later | Later occurrence | Shift forward |
| reject | Throw RangeError | Throw RangeError |

Default: `compatible`.

## DateRange

### Construction

```typescript
const period = range(start, end, options);
```

Endpoints are accessible through the `start` and `end` properties.

### Methods

| Method | Description |
|---|---|
| `contains(input)` | Checks endpoint-inclusive containment |
| `containsRange(other)` | Checks complete range containment |
| `overlaps(other)` | Checks intersection, including touching endpoints |
| `isSame(other)` | Checks equality of endpoints |
| `intersection(other)` | Returns the common interval or null |
| `union(other)` | Combines overlapping intervals or returns null |
| `diff(unit?, options?)` | Difference between endpoints |
| `duration()` | Structured duration |
| `iterate(step?, options?)` | Iterates through dates |
| `toArray(step?, options?)` | Materializes dates into an array |
| `clone()` | Returns an independent range |
| `toObject()` | Returns range endpoints |
| `toJSON()` | Serializes endpoints as ISO timestamps |
| `toString()` | String representation |

### Iteration

```typescript
for (const d of period) {
    console.log(d.format("YYYY-MM-DD"));
}
```

The default iteration step is one calendar day.

```typescript
period.toArray(
    { days: 7 },
    {
        includeEnd: true,
        limit: 1000
    }
);
```

The default array limit is 10,000 elements.

An endpoint is included only when iteration reaches it exactly. Iteration steps must contain nonnegative integer values, with at least one positive value.

## Standalone functions

The package also exports functional utilities.

### Formatting and parsing

- `formatDate()`
- `parseDate()`
- `formatRelative()`
- `formatDuration()`

### Manipulation

- `addDate()`
- `subtractDate()`
- `setDate()`
- `addZoned()`
- `subtractZoned()`
- `setZoned()`

### Comparison and calendar

- `compareDates()`
- `isBetweenDates()`
- `isWeekend()`
- `isWeekday()`
- `startOf()`
- `endOf()`
- `isLeapYear()`
- `daysInYear()`
- `daysInMonth()`
- `dayOfYear()`
- `quarterOfYear()`
- `getISOWeek()`
- `startOfZoned()`
- `endOfZoned()`
- `compareZoned()`

### Duration

- `diffDates()`
- `durationBetween()`

### Timezone

- `getSystemTimezone()`
- `normalizeTimezone()`
- `isValidTimezone()`
- `getZonedComponents()`
- `getTimezoneOffset()`
- `getTimezoneName()`
- `clearTimezoneCache()`

Standalone native calendar functions use the system timezone unless a timezone-aware alternative or option is provided.

## Error handling

Invalid dates, unsupported timezone identifiers, invalid calendar components and invalid duration values generally produce RangeError exceptions.

```typescript
try {
    date("invalid-date");
} catch (error) {
    console.error(error);
}
```

## Limitations

- Non-ISO date strings may fall back to native JavaScript parsing.
- Historical timezone data and locale availability depend on the host runtime.
- Rare historical timezone transitions and unusual sub-hour calendar boundaries may require additional handling.
- Calendar month arithmetic is not always reversible because months have different lengths.
- Negative structured durations are not guaranteed to reconstruct the original timestamp through reverse arithmetic.
- If the system timezone changes while the application is running, call `clearTimezoneCache()`.
- JavaScript Date's representable range and millisecond precision apply.