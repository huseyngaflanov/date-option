# Performance Benchmarks

These benchmarks compare date-option with native JavaScript Date, Day.js, Moment.js, date-fns and Luxon.

Results are specific to the tested hardware, runtime, library versions and workloads.

## Environment

- Hardware: Apple MacBook Air M2
- Platform: macOS, ARM64
- Runtime: Node.js
- Benchmark runner: Tinybench
- Bundler: esbuild
- Tested package: date-option 2.0.0 development build

Exact runtime and dependency versions should be recorded when reproducing the benchmarks.

## Execution speed

Average operations per second. Higher is better.

| Library | Creation | Getters | Format | Add days | Difference | Timezone |
|---|---:|---:|---:|---:|---:|---:|
| Native | 9,420,125 | 14,519,999 | — | 5,340,543 | 19,792,199 | 1,079,984 |
| date-option | 9,337,414 | 19,717,806 | 1,285,821 | 3,206,718 | 19,609,566 | 152,718 |
| Day.js | 4,497,370 | 11,208,537 | 579,302 | 943,017 | 1,671,092 | 15,523 |
| Moment.js | 2,891,264 | 5,621,170 | 1,584,812 | 1,559,703 | 1,121,274 | — |
| date-fns | — | — | 673,990 | 5,263,584 | 3,828,632 | 155,196 |
| Luxon | 2,447,172 | 19,954,121 | 739,902 | 387,212 | 623,740 | 155,863 |

The date-fns timezone result uses date-fns-tz.

Native timezone formatting uses a cached Intl.DateTimeFormat instance.

Moment.js timezone conversion is excluded because it requires an additional timezone package.

## Bundle size

Measured by bundling a small application that formats a date using a YYYY-MM-DD-equivalent pattern.

All applications are bundled and minified with equivalent esbuild settings.

| Library | Minified | Gzip | Brotli |
|---|---:|---:|---:|
| Native Date | 51 B | 71 B | 55 B |
| Day.js | 7,779 B | 3,406 B | 3,117 B |
| date-option | 17,954 B | 5,653 B | 5,102 B |
| date-fns | 19,640 B | 5,709 B | 5,060 B |
| Moment.js | 63,758 B | 20,687 B | 18,682 B |
| Luxon | 70,915 B | 22,027 B | 19,672 B |

These measurements represent the bundled cost of the selected formatting workload, not equivalent full-feature builds of every library.

## Memory consumption

The following measurements were collected during the preceding optimization round, using 100,000 retained date objects.

| Library | Heap increase | Bytes per object | RSS increase |
|---|---:|---:|---:|
| Native Date | 8.66 MiB | 91 | 20.00 MiB |
| date-option | 14.50 MiB | 152 | 34.31 MiB |
| Day.js | 28.99 MiB | 304 | 55.95 MiB |
| Moment.js | 42.74 MiB | 448 | 114.81 MiB |
| Luxon | 63.34 MiB | 664 | 132.81 MiB |

Each library was tested in an independent Node.js process with explicit garbage collection.

Heap measurements are approximate and depend on V8 allocation behavior.

## Import performance

Median dynamic import time across five independent processes, collected during the preceding optimization round.

| Library | Median import time |
|---|---:|
| date-option | 1.175 ms |
| Day.js | 1.648 ms |
| Luxon | 4.790 ms |
| Moment.js | 5.522 ms |
| date-fns | 933.673 ms |

The unusually high date-fns result applies to the measured full-package import and should not be interpreted as representative of individual function imports or production bundles.

## Optimization history

| Operation | Original implementation | Optimized implementation | Improvement |
|---|---:|---:|---:|
| Date creation | 22,812 | 9,337,414 | 409.3x |
| Formatting | 150,397 | 1,285,821 | 8.55x |
| Calendar addition | 10,296 | 3,206,718 | 311.5x |
| Timestamp difference | 20,608 | 19,609,566 | 951.6x |
| Timezone conversion | 16,884 | 152,718 | 9.05x |

The primary optimizations were:

- Cached system timezone detection.
- Cached timezone normalization.
- Cached internationalization formatters.
- Native UTC and system-local calendar fast paths.
- Reuse of cached date components.
- Elimination of unnecessary wrapper allocations.
- Direct timestamp comparisons and differences.

## Reproducing the benchmarks

Clone the repository and build the package.

```bash
npm ci
npm run build

cd benchmarks
npm ci
cd ..
```

Run the speed and bundle size benchmarks:

```bash
npm run benchmark
npm run benchmark:size
```

Run the retained-memory benchmark:

```bash
npm run benchmark:memory -- date-option 100000
```

Run the import benchmark:

```bash
npm run benchmark:startup -- date-option
```

## Methodological limitations

Microbenchmarks do not necessarily predict complete application performance.

Results may vary depending on:

- Node.js and V8 versions.
- Hardware and operating system.
- System timezone.
- Garbage collection.
- CPU temperature and power management.
- JIT optimization and warmup.
- Date patterns and workloads.

Repeated operations on existing objects benefit from cached calendar components. Other workloads, including creating a new date for each operation, may produce different results.

The benchmark suite is included in the repository to encourage independent reproduction.