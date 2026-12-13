
import { build } from "esbuild";

import {
    gzipSync,
    brotliCompressSync
} from "node:zlib";

import { fileURLToPath } from "node:url";

const directory = fileURLToPath(
    new URL(".", import.meta.url)
);

const entries = {
    "Native Date": `
        console.log(
            new Date().toISOString().slice(0, 10)
        );
    `,

    "date-option": `
        import { date } from "../dist/index.js";
        console.log(date().format("YYYY-MM-DD"));
    `,

    "Day.js": `
        import dayjs from "dayjs";
        console.log(dayjs().format("YYYY-MM-DD"));
    `,

    "Moment.js": `
        import moment from "moment";
        console.log(moment().format("YYYY-MM-DD"));
    `,

    "date-fns": `
        import { format } from "date-fns";
        console.log(format(new Date(), "yyyy-MM-dd"));
    `,

    "Luxon": `
        import { DateTime } from "luxon";
        console.log(
            DateTime.now().toFormat("yyyy-MM-dd")
        );
    `
};

const results = [];

for (const [library, contents] of Object.entries(entries)) {
    const result = await build({
        stdin: {
            contents,
            resolveDir: directory,
            loader: "js"
        },

        bundle: true,
        minify: true,
        treeShaking: true,
        platform: "browser",
        format: "esm",
        target: "es2022",
        legalComments: "none",
        write: false
    });

    const buffer = result.outputFiles[0].contents;

    results.push({
        library,
        bytes: buffer.length,
        gzip_bytes: gzipSync(buffer).length,
        brotli_bytes: brotliCompressSync(buffer).length
    });
}

results.sort(
    (a, b) => a.gzip_bytes - b.gzip_bytes
);

console.table(results);
