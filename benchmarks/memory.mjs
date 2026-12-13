
import { performance } from "node:perf_hooks";

const library = process.argv[2] ?? "date-option";
const COUNT = Number(process.argv[3] ?? 100_000);

const TIMESTAMP = 1797206400000;

if (!global.gc) {
    throw new Error(
        "Run Node.js with --expose-gc"
    );
}

let create;

switch (library) {
    case "native":
        create = timestamp => new Date(timestamp);
        break;

    case "date-option": {
        const { date } = await import(
            "../dist/index.js"
            );

        create = timestamp => date(timestamp);
        break;
    }

    case "dayjs": {
        const { default: dayjs } = await import("dayjs");

        create = timestamp => dayjs(timestamp);
        break;
    }

    case "moment": {
        const { default: moment } = await import("moment");

        create = timestamp => moment(timestamp);
        break;
    }

    case "luxon": {
        const { DateTime } = await import("luxon");

        create = timestamp =>
            DateTime.fromMillis(timestamp);
        break;
    }

    default:
        throw new Error(`Unknown library: ${library}`);
}

// Warm up the library.

for (let i = 0; i < 1000; i++) {
    create(TIMESTAMP + i);
}

const objects = new Array(COUNT);

global.gc();

const before = process.memoryUsage();
const start = performance.now();

for (let i = 0; i < COUNT; i++) {
    objects[i] = create(TIMESTAMP + i);
}

const elapsed = performance.now() - start;

global.gc();

const after = process.memoryUsage();

const heap = after.heapUsed - before.heapUsed;
const rss = after.rss - before.rss;

console.log(JSON.stringify({
    library,
    objects: objects.length,
    creation_ms: Number(elapsed.toFixed(2)),
    heap_MB: Number((heap / 1024 ** 2).toFixed(2)),
    rss_MB: Number((rss / 1024 ** 2).toFixed(2)),
    heap_bytes_per_object: Math.round(heap / COUNT)
}, null, 2));

// Keep the objects alive.
console.log(
    "Last timestamp:",
    Number(objects[COUNT - 1])
);
