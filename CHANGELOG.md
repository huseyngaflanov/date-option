# Changelog

All notable changes to date-option are documented in this file.

The project follows Semantic Versioning.

## [2.0.0] — Unreleased

A complete modernization of date-option, rewritten in TypeScript with an expanded immutable, timezone-aware API.

### Added

- TypeScript implementation and bundled declaration files.
- ESM and CommonJS distribution.
- `date()` and `range()` factory functions.
- String and numeric date initialization.
- Token-based date formatting.
- Locale-aware month and weekday names.
- Immutable date manipulation.
- Calendar-aware month and year arithmetic.
- Date comparisons and range predicates.
- Calendar boundary operations.
- Leap year and ISO week calculations.
- Elapsed-time differences.
- Structured calendar durations.
- Relative time formatting.
- Human-readable duration formatting.
- Iterable date ranges.
- Range intersection, union and overlap detection.
- IANA timezone support.
- UTC conversion.
- Timezone-aware parsing.
- DST disambiguation.
- Standalone functional utilities.
- Automated testing and performance benchmarks.

### Changed

- Rewritten the original JavaScript implementation in TypeScript.
- Date instances now copy their input dates rather than retaining mutable references.
- Date manipulation methods return new instances.
- Improved package metadata and module resolution.
- Changed the project license from ISC to MIT.
- Optimized timezone calculations and internationalization caching.

### Fixed

- `getDayMonthYearFormat()` now returns the day of the month rather than the weekday index.
- Improved handling of invalid dates.
- Improved month-end and leap-year arithmetic.

### Performance

- Introduced cached timezone normalization and formatter reuse.
- Added native calendar fast paths.
- Reduced unnecessary date wrapper allocations.
- Improved date creation and timestamp difference throughput.

## [1.0.0] — 2022

Initial public release.

- Basic DateOption wrapper.
- Native-style date getters.
- Military time formatting.
- Day-month-year formatting.
- CommonJS module support.

---

# Migration guide: 1.0 to 2.0

## Existing imports

The original CommonJS named export remains supported.

```javascript
const { DateOption } = require("date-option");

const d = new DateOption();
```

Version 2.0 also supports ES modules.

```typescript
import date, { DateOption } from "date-option";
```

## Immutable dates

Version 1.0 retained a reference to the original native Date object.

Version 2.0 copies input dates, protecting instances from external mutation.

Use the new manipulation methods instead of modifying internal date state.

```typescript
const d = date();

const tomorrow = d.add({ days: 1 });
```

The original instance remains unchanged.

## Accessing native dates

Use `toDate()` to obtain an independent native Date object.

```typescript
const native = date().toDate();
```

Do not rely on accessing or modifying the internal `.date` property.

## Month indexing

The native-style getter remains zero-based:

```typescript
d.getMonth(); // 0–11
```

The new month property uses conventional calendar indexing:

```typescript
d.month; // 1–12
```

## Formatting correction

In version 1.0, `getDayMonthYearFormat()` incorrectly used the weekday index.

Version 2.0 returns the actual calendar day.

For example, December 14, 2026 is now represented as:

```text
14 December 2026
```

## Invalid dates

Version 2.0 validates date inputs and throws RangeError for invalid dates.

```typescript
date("invalid-date");
```

Applications that accept user-provided dates should handle invalid input explicitly.

## Timezone options

Without an explicit timezone, date parsing preserves native JavaScript parsing behavior.

When an explicit timezone is provided, supported offset-free ISO strings are interpreted in that timezone.

```typescript
date("2026-12-14T12:00:00", {
    timezone: "Asia/Baku"
});
```

Strings containing explicit offsets represent absolute instants.

## License

Version 2.0 is distributed under the MIT license.