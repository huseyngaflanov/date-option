
import { Bench } from "tinybench";

import { date } from "../dist/index.js";

import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";

import moment from "moment";
import { DateTime } from "luxon";

import {
    format,
    addDays,
    differenceInMilliseconds
} from "date-fns";

import { formatInTimeZone } from "date-fns-tz";

dayjs.extend(utc);
dayjs.extend(timezone);

const TIMESTAMP = 1797206400000;
const ZONE = "America/New_York";

const nativeDate = new Date(TIMESTAMP);

const dates = {
    option: date(TIMESTAMP),
    dayjs: dayjs(TIMESTAMP),
    moment: moment(TIMESTAMP),
    luxon: DateTime.fromMillis(TIMESTAMP)
};

const earlier = TIMESTAMP - 86400000;

// Retain results so that operations are observable.
let sink;

async function benchmark(name, tasks) {
    console.log(`\n=== ${name} ===\n`);

    const bench = new Bench({
        time: 500,
        warmupTime: 250
    });

    for (const [library, task] of Object.entries(tasks)) {
        bench.add(library, () => {
            sink = task();
        });
    }

    await bench.run();

    console.table(bench.table());
}

// 1. Creation

await benchmark("Date creation", {
    "Native Date": () => new Date(TIMESTAMP),
    "date-option": () => date(TIMESTAMP),
    "Day.js": () => dayjs(TIMESTAMP),
    "Moment.js": () => moment(TIMESTAMP),
    "Luxon": () => DateTime.fromMillis(TIMESTAMP)
});

// 2. Read calendar fields

await benchmark("Get year, month, day", {
    "Native Date": () =>
        nativeDate.getFullYear() +
        nativeDate.getMonth() + 1 +
        nativeDate.getDate(),

    "date-option": () =>
        dates.option.year +
        dates.option.month +
        dates.option.day,

    "Day.js": () =>
        dates.dayjs.year() +
        dates.dayjs.month() + 1 +
        dates.dayjs.date(),

    "Moment.js": () =>
        dates.moment.year() +
        dates.moment.month() + 1 +
        dates.moment.date(),

    "Luxon": () =>
        dates.luxon.year +
        dates.luxon.month +
        dates.luxon.day
});

// 3. Formatting

await benchmark("Format YYYY-MM-DD", {
    "date-option": () =>
        dates.option.format("YYYY-MM-DD"),

    "Day.js": () =>
        dates.dayjs.format("YYYY-MM-DD"),

    "Moment.js": () =>
        dates.moment.format("YYYY-MM-DD"),

    "date-fns": () =>
        format(nativeDate, "yyyy-MM-dd"),

    "Luxon": () =>
        dates.luxon.toFormat("yyyy-MM-dd")
});

// 4. Calendar arithmetic

await benchmark("Add 7 calendar days", {
    "Native Date": () => {
        const d = new Date(TIMESTAMP);
        d.setDate(d.getDate() + 7);
        return d;
    },

    "date-option": () =>
        dates.option.add({ days: 7 }),

    "Day.js": () =>
        dates.dayjs.add(7, "day"),

    "Moment.js": () =>
        dates.moment.clone().add(7, "days"),

    "date-fns": () =>
        addDays(nativeDate, 7),

    "Luxon": () =>
        dates.luxon.plus({ days: 7 })
});

// 5. Elapsed difference

const previous = {
    native: new Date(earlier),
    option: date(earlier),
    dayjs: dayjs(earlier),
    moment: moment(earlier),
    luxon: DateTime.fromMillis(earlier)
};

await benchmark("Millisecond difference", {
    "Native Date": () =>
        nativeDate.getTime() -
        previous.native.getTime(),

    "date-option": () =>
        dates.option.diff(previous.option),

    "Day.js": () =>
        dates.dayjs.diff(previous.dayjs),

    "Moment.js": () =>
        dates.moment.diff(previous.moment),

    "date-fns": () =>
        differenceInMilliseconds(
            nativeDate,
            previous.native
        ),

    "Luxon": () =>
        dates.luxon.diff(
            previous.luxon,
            "milliseconds"
        ).milliseconds
});

// 6. Timezone conversion and formatting

const nativeFormatter = new Intl.DateTimeFormat(
    "en-GB",
    {
        timeZone: ZONE,
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
    }
);

await benchmark("Timezone conversion + HH:mm", {
    "Native Intl": () =>
        nativeFormatter.format(nativeDate),

    "date-option": () =>
        dates.option.tz(ZONE).format("HH:mm"),

    "Day.js": () =>
        dates.dayjs.tz(ZONE).format("HH:mm"),

    "date-fns-tz": () =>
        formatInTimeZone(
            nativeDate,
            ZONE,
            "HH:mm"
        ),

    "Luxon": () =>
        dates.luxon.setZone(ZONE)
            .toFormat("HH:mm")
});

console.log("\nBenchmarks completed.");
