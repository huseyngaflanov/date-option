
import { performance } from "node:perf_hooks";

const library = process.argv[2] ?? "date-option";

const modules = {
    "date-option": "../dist/index.js",
    "dayjs": "dayjs",
    "moment": "moment",
    "date-fns": "date-fns",
    "luxon": "luxon"
};

if (!(library in modules)) {
    throw new Error("Unknown library");
}

const before = process.memoryUsage();
const start = performance.now();

const imported = await import(modules[library]);

const elapsed = performance.now() - start;
const after = process.memoryUsage();

console.log(JSON.stringify({
    library,
    import_ms: Number(elapsed.toFixed(3)),
    heap_delta_KB: Math.round(
        (after.heapUsed - before.heapUsed) / 1024
    ),
    rss_delta_KB: Math.round(
        (after.rss - before.rss) / 1024
    ),
    exports: Object.keys(imported).length
}));
