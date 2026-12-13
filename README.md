# date-option

[![npm version](https://img.shields.io/npm/v/date-option)](https://www.npmjs.com/package/date-option)
[![npm downloads](https://img.shields.io/npm/dw/date-option)](https://www.npmjs.com/package/date-option)
[![License: MIT](https://img.shields.io/badge/license-MIT-yellow.svg)](./LICENSE)
[![Dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen)](https://www.npmjs.com/package/date-option)

A lightweight JavaScript date utility library, designed to make working with native dates simpler and more intuitive.

**Simple. Lightweight. Dependency-free.**

## Project status

Originally published in 2022, `date-option` is being revived and modernized in TypeScript. The goal of version 2.0 is to provide a convenient, predictable API for everyday date operations without introducing unnecessary runtime dependencies.

> The currently published npm release is **1.0.0**. Version 2.0 is under development. The examples in the Usage and API Reference sections describe version 1.0.0; proposed features are listed separately in the roadmap.

## Contents

- [Installation](#installation)
- [Usage](#usage)
- [API reference](#api-reference)
- [Known limitations](#known-limitations)
- [Version 2.0 roadmap](#version-20-roadmap)
- [Local development](#local-development)
- [Contributing](#contributing)
- [License](#license)

## Installation

Install the published stable version using npm:

```sh
npm install date-option
```

To explicitly install the original release:

```sh
npm install date-option@1.0.0
```

## Usage

Version 1.0.0 uses CommonJS and exports the `DateOption` class.

```js
const { DateOption } = require('date-option');

const now = new DateOption();

console.log(now.getMilitaryTime()); // e.g. '14:05'
```

You can also wrap an existing JavaScript `Date` instance:

```js
const { DateOption } = require('date-option');

const date = new DateOption(new Date(2026, 11, 13, 9, 5, 30, 250));

console.log(date.getMilitaryTime()); // '09:05'
console.log(date.getFullYear());     // 2026
console.log(date.getMonth());        // 11 (December)
console.log(date.getDay());          // 0 (Sunday)
```

The numeric `Date` constructor uses zero-based months, so `11` represents December. These examples use local time.

## API reference

### `new DateOption(date?)`

Creates a wrapper around a native JavaScript `Date` object. When no argument is provided, it uses `new Date()`.

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `date` | `Date` | `new Date()` | Native date to wrap. |

### Date and time components

The original component getters delegate directly to the corresponding native `Date` methods.

| Method | Return type | Description |
| --- | --- | --- |
| `getMilliseconds()` | `number` | Milliseconds, 0–999. |
| `getSeconds()` | `number` | Seconds, 0–59. |
| `getMinutes()` | `number` | Minutes, 0–59. |
| `getHours()` | `number` | Local hours, 0–23. |
| `getDay()` | `number` | Day of the week, 0 (Sunday)–6 (Saturday). |
| `getMonth()` | `number` | Month, 0 (January)–11 (December). |
| `getFullYear()` | `number` | Full local calendar year. |

The ranges above assume a valid date.

### `getMilitaryTime()`

Returns the local time in 24-hour `HH:mm` format, with leading zeros.

```js
const date = new DateOption(new Date(2026, 11, 13, 9, 5));

console.log(date.getMilitaryTime()); // '09:05'
```

**Returns:** `string`.

### `getDayMonthYearFormat()`

Returns a string containing a numeric weekday, an English month name and the full year in version 1.0.0.

```js
const date = new DateOption(new Date(2026, 11, 13));

console.log(date.getDayMonthYearFormat()); // '0 December 2026'
```

**Returns:** `string`.

**Known bug:** The original implementation uses `getDay()` instead of `getDate()`, so it returns the weekday number rather than the day of the month. This is planned to be corrected in version 2.0.

## Known limitations

Version 1.0.0 is intentionally small:

- Uses local time only and has no configurable time-zone support.
- Provides CommonJS exports, with no bundled TypeScript declarations.
- Does not validate invalid dates or provide custom parsing.
- Stores the supplied `Date` by reference, rather than cloning it.
- Does not currently provide date arithmetic, comparisons or customizable formatting.
- Uses English month names in its legacy date formatter.

## Version 2.0 roadmap

The next major release aims to expand the original API while preserving its lightweight approach. The following items are planned, not guaranteed to be implemented or available yet.

- [ ] Migrate the implementation to TypeScript.
- [ ] Support both ESM and CommonJS, with type declarations.
- [ ] Preserve legacy methods where practical and correct the date formatting bug.
- [ ] Introduce a convenient `date()` factory.
- [ ] Add token-based date formatting.
- [ ] Add immutable date arithmetic (`add`, `subtract`, `set`).
- [ ] Add date comparisons and calendar helpers.
- [ ] Add date differences and relative time formatting.
- [ ] Explore native `Intl`-based localization and time-zone formatting.
- [ ] Define behavior for invalid dates, month boundaries and daylight saving time.
- [ ] Build comprehensive automated tests and API documentation.
- [ ] Measure package size and verify published package compatibility.

### Proposed API

The following TypeScript example illustrates the intended direction of version 2.0. It is **not supported by version 1.0.0** and may change during development.

```ts
import { date } from 'date-option';

const result = date(new Date(2026, 11, 13))
    .add({ days: 5 })
    .format('YYYY-MM-DD');

console.log(result); // Intended result: '2026-12-18'
```

## Local development

The development branch is being prepared with TypeScript, tsup and Vitest. It requires a compatible Node.js and npm installation (Node.js 24 is the development environment used for this project).

```sh
git clone https://github.com/huseyngaflanov/date-option.git
cd date-option
npm install
```

The planned development scripts are configured as follows:

| Command | Purpose |
| --- | --- |
| `npm run build` | Build ESM, CommonJS and declaration files. |
| `npm run dev` | Rebuild when source files change. |
| `npm run typecheck` | Check TypeScript types without emitting files. |
| `npm test` | Run the automated test suite. |
| `npm run test:watch` | Run tests in watch mode. |

During the migration, builds and tests may not pass until their corresponding source files and test cases have been implemented.

### Test the library in another local project

After the library builds successfully, run the following from the library directory:

```sh
npm run build
npm link
```

Then, in your test project:

```sh
npm link date-option
```

Keep `npm run dev` running in the library directory to rebuild automatically as you work. This lets you test local changes without publishing to npm.

## Contributing

Contributions, suggestions and bug reports are welcome.

1. Open an [issue](https://github.com/huseyngaflanov/date-option/issues) to report a bug or discuss a feature.
2. Fork the repository and create a branch for your change.
3. Add or update relevant tests and documentation.
4. Run the type checker, tests and build when available.
5. Submit a pull request describing your changes.

Please include reproducible examples in bug reports, especially for issues involving time zones, locale settings or calendar boundaries.

## License

The development version is licensed under the [MIT License](./LICENSE).

The original `1.0.0` release was published under the ISC License and remains available under its original terms.

Copyright (c) 2022–2026 Huseyn Gaflanov.

---

Created and maintained by [Huseyn Gaflanov](https://github.com/huseyngaflanov).

[GitHub](https://github.com/huseyngaflanov/date-option) · [npm](https://www.npmjs.com/package/date-option) · [Report an issue](https://github.com/huseyngaflanov/date-option/issues)
