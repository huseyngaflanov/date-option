
import type {
    DateInput,
    Disambiguation
} from "./types";

import { daysInMonth } from "./manipulate";

import {
    componentsToUTC,
    fromWallDate
} from "./timezone";

const LOCAL_ISO_PATTERN =
    /^(\d{4}|[+-]\d{6})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?$/;

export function parseDate(
    input: DateInput,
    timezone?: string,
    disambiguation: Disambiguation = "compatible"
): Date {
    if (input instanceof Date) {
        return validate(
            new Date(input.getTime())
        );
    }

    if (typeof input === "number") {
        return validate(new Date(input));
    }

    if (timezone === undefined) {
        return validate(new Date(input));
    }

    const match = LOCAL_ISO_PATTERN.exec(input);

    // Explicit offsets and other native formats
    // retain standard JavaScript parsing behavior.
    if (!match) {
        return validate(new Date(input));
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const hour = Number(match[4] ?? 0);
    const minute = Number(match[5] ?? 0);
    const second = Number(match[6] ?? 0);

    const millisecond = Number(
        (match[7] ?? "").padEnd(3, "0")
    );

    if (
        month < 1 ||
        month > 12 ||
        day < 1 ||
        day > daysInMonth(year, month) ||
        hour > 23 ||
        minute > 59 ||
        second > 59
    ) {
        throw new RangeError(
            "Invalid date components"
        );
    }

    const wall = componentsToUTC({
        year,
        month,
        day,
        hour,
        minute,
        second,
        millisecond
    });

    return fromWallDate(
        wall,
        timezone,
        disambiguation
    );
}

function validate(date: Date): Date {
    if (!Number.isFinite(date.getTime())) {
        throw new RangeError("Invalid date");
    }

    return date;
}
