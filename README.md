# date-option

A lightweight, fast, immutable and timezone-aware date library for JavaScript and TypeScript.

[![npm version](https://img.shields.io/npm/v/date-option)](https://www.npmjs.com/package/date-option)
[![npm downloads](https://img.shields.io/npm/dm/date-option)](https://www.npmjs.com/package/date-option)
[![License: MIT](https://img.shields.io/npm/l/date-option)](LICENSE)
[![CI](https://github.com/huseyngaflanov/date-option/actions/workflows/ci.yml/badge.svg)](https://github.com/huseyngaflanov/date-option/actions)
![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)

## Why date-option?

Working with dates should be simple, predictable and efficient.

`date-option` combines a convenient object-oriented API with native JavaScript date functionality, internationalization and timezone support — without external runtime dependencies.

- **Lightweight** — approximately 5.52 KiB gzipped in our formatting benchmark.
- **Fast** — near-native performance for date creation and timestamp differences in our benchmarks.
- **Immutable** — operations return new date instances.
- **Timezone-aware** — IANA timezones and DST disambiguation.
- **TypeScript-first** — built-in type declarations.
- **Localized** — powered by native `Intl` APIs.
- **Zero dependencies** — no external runtime dependencies.
- **Compatible** — supports ESM and CommonJS.

## Installation

```bash
npm install date-option
```

### ES Modules

```typescript
import date, { DateOption, range } from "date-option";
```

### CommonJS

```javascript
const { date, DateOption, range } = require("date-option");
```

## Quick start

```typescript
import date from "date-option";

const now = date();

console.log(now.format("YYYY-MM-DD HH:mm:ss"));

const tomorrow = now.add({ days: 1 });

const nextMonth = now.add({ months: 1 });

const beginning = now.startOf("month");
```

All date manipulation methods return new instances, leaving the original date unchanged.

## Creating dates

```typescript
date();
date(new Date());
date(1797206400000);
date("2026-12-14");
date("2026-12-14T12:00:00Z");

new DateOption();
```

Dates can also be created with locale and timezone options.

```typescript
const d = date("2026-12-14T12:00:00", {
    locale: "en-US",
    timezone: "Asia/Baku"
});

d.toISOString();
// "2026-12-14T08:00:00.000Z"
```

## Formatting

```typescript
const d = date("2026-12-14T15:30:45Z").utc();

d.format("YYYY-MM-DD");
// "2026-12-14"

d.format("HH:mm:ss");
// "15:30:45"

d.format("dddd, D MMMM YYYY");
// "Monday, 14 December 2026"

d.format("YYYY-MM-DD [at] HH:mm");
// "2026-12-14 at 15:30"
```

## Manipulation

```typescript
const d = date("2026-01-31", {
    timezone: "UTC"
});

d.add({ months: 1 }).format("YYYY-MM-DD");
// "2026-02-28"

d.subtract({ days: 7 });

d.add({
    days: 3,
    hours: 5,
    minutes: 30
});

d.set({
    year: 2027,
    month: 6,
    day: 15
});
```

Month and year arithmetic automatically clamps dates to valid calendar boundaries.

## Comparisons

```typescript
const a = date("2026-01-01");
const b = date("2026-06-01");

a.isBefore(b); // true
a.isAfter(b);  // false
a.isSame(b);   // false

a.isSame(b, "year"); // true

date().isToday();
date().isTomorrow();
date().isWeekend();
```

Check whether a date falls within a range:

```typescript
date("2026-06-15").isBetween(
    "2026-06-01",
    "2026-06-30",
    { inclusivity: "[]" }
);
// true
```

## Calendar operations

```typescript
const d = date();

d.startOf("day");
d.endOf("month");

d.isLeapYear();
d.daysInMonth();
d.daysInYear();
d.dayOfYear();

d.quarter();
d.weekOfYear();
d.weekYear();
```

Weeks follow ISO conventions, beginning on Monday.

## Differences and durations

```typescript
const a = date("2026-01-01T00:00:00Z");
const b = a.add({ days: 10, hours: 5 });

b.diff(a, "hour");
// 245

b.diff(a, "day", { fractional: true });
// 10.208333333333334

a.durationUntil(b);
// {
//     years: 0,
//     months: 0,
//     weeks: 0,
//     days: 10,
//     hours: 5,
//     minutes: 0,
//     seconds: 0,
//     milliseconds: 0
// }

a.humanizeUntil(b);
// "10 days, 5 hours"
```

Elapsed differences and calendar durations are intentionally distinct operations.

## Relative time

```typescript
const now = date();

now.subtract({ minutes: 5 }).relative();
// "5 minutes ago"

now.add({ days: 1 }).relative();
// "tomorrow"

now.add({ months: 3 }).relativeTo(now, {
    unit: "month"
});
// "in 3 months"
```

Relative time supports localization, numeric formatting and multiple display styles.

## Date ranges

```typescript
import { range } from "date-option";

const period = range(
    "2026-12-01",
    "2026-12-07"
);

period.contains("2026-12-04");
// true

period.diff("day");
// 6

for (const d of period) {
    console.log(d.format("YYYY-MM-DD"));
}
```

Use custom iteration steps:

```typescript
const dates = period.toArray({
    days: 2
});
```

Date ranges also support intersections, unions, overlap detection and duration calculations.

## Timezones

Convert the same instant between timezones:

```typescript
const d = date("2026-12-14T12:00:00Z");

d.tz("Asia/Baku").format("HH:mm Z");
// "16:00 +04:00"

d.tz("America/New_York").format("HH:mm Z");
// "07:00 -05:00"

d.utc().format("HH:mm Z");
// "12:00 +00:00"
```

Timezone conversion never changes the underlying timestamp.

### Daylight saving time

Calendar arithmetic accounts for timezone transitions.

```typescript
const d = date("2026-03-07T12:00:00", {
    timezone: "America/New_York"
});

d.add({ days: 1 }).format("HH:mm");
// "12:00"

d.add({ hours: 24 }).format("HH:mm");
// "13:00"
```

Ambiguous and nonexistent local times can be handled explicitly:

```typescript
date("2026-11-01T01:30:00", {
    timezone: "America/New_York",
    disambiguation: "later"
});
```

Supported strategies:

- `compatible`
- `earlier`
- `later`
- `reject`

## Localization

`date-option` uses native internationalization APIs, eliminating the need to bundle locale dictionaries.

```typescript
const d = date("2026-12-14", {
    timezone: "UTC"
});

d.locale("en-US").format("D MMMM YYYY");
// "14 December 2026"

d.locale("az-AZ").format("D MMMM YYYY");
// "14 dekabr 2026"
```

Locale availability and some localized output depend on the host runtime's internationalization data.

## Performance

The following results were measured using the 2.0 development build on an Apple M2 MacBook Air.

Average operations per second, in millions:

| Operation | date-option | Day.js | Moment.js | Luxon |
|---|---:|---:|---:|---:|
| Creation | 9.34 | 4.50 | 2.89 | 2.45 |
| Cached getters | 19.72 | 11.21 | 5.62 | 19.95 |
| Formatting | 1.29 | 0.58 | 1.58 | 0.74 |
| Calendar addition | 3.21 | 0.94 | 1.56 | 0.39 |
| Millisecond difference | 19.61 | 1.67 | 1.12 | 0.62 |
| Timezone conversion | 0.153 | 0.016 | — | 0.156 |

These are workload-specific microbenchmark results, not guarantees of performance in every application.

See [Benchmarks](docs/BENCHMARKS.md) for methodology and additional comparisons.

## Documentation

- [API Reference](docs/API.md)
- [Performance Benchmarks](docs/BENCHMARKS.md)
- [Changelog and Migration Guide](CHANGELOG.md)

## Contributing

Contributions, bug reports and suggestions are welcome.

```bash
git clone https://github.com/huseyngaflanov/date-option.git
cd date-option
npm install

npm run typecheck
npm test
npm run build
```

Please include regression tests when reporting or fixing calendar and timezone-related bugs.

## License

MIT © Huseyn Gaflanov