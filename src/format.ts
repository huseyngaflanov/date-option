const TOKEN_PATTERN =
    /\[([^\]]*)\]|YYYY|YY|MMMM|MMM|MM|M|DD|D|dddd|ddd|d|HH|H|hh|h|mm|m|ss|s|SSS|A|a|ZZ|Z/g;

function pad(value: number, length = 2): string {
    return String(value).padStart(length, "0");
}

function formatOffset(date: Date, separator: string): string {
    const offset = -date.getTimezoneOffset();

    const sign = offset >= 0 ? "+" : "-";
    const absolute = Math.abs(offset);

    const hours = Math.floor(absolute / 60);
    const minutes = absolute % 60;

    return `${sign}${pad(hours)}${separator}${pad(minutes)}`;
}

function localizedName(
    date: Date,
    locale: string,
    options: Intl.DateTimeFormatOptions
): string {
    return new Intl.DateTimeFormat(locale, {
        calendar: "gregory",
        ...options
    }).format(date);
}

export function formatDate(
    date: Date,
    pattern: string,
    locale = "en-US"
): string {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekday = date.getDay();

    const hour = date.getHours();
    const minute = date.getMinutes();
    const second = date.getSeconds();
    const millisecond = date.getMilliseconds();

    const hour12 = hour % 12 || 12;

    const tokens: Record<string, () => string> = {
        YYYY: () => year < 0
            ? `-${pad(Math.abs(year), 4)}`
            : pad(year, 4),

        YY: () => pad(((year % 100) + 100) % 100),

        MMMM: () => localizedName(date, locale, {
            month: "long"
        }),

        MMM: () => localizedName(date, locale, {
            month: "short"
        }),

        MM: () => pad(month),
        M: () => String(month),

        DD: () => pad(day),
        D: () => String(day),

        dddd: () => localizedName(date, locale, {
            weekday: "long"
        }),

        ddd: () => localizedName(date, locale, {
            weekday: "short"
        }),

        d: () => String(weekday),

        HH: () => pad(hour),
        H: () => String(hour),

        hh: () => pad(hour12),
        h: () => String(hour12),

        mm: () => pad(minute),
        m: () => String(minute),

        ss: () => pad(second),
        s: () => String(second),

        SSS: () => pad(millisecond, 3),

        A: () => hour < 12 ? "AM" : "PM",
        a: () => hour < 12 ? "am" : "pm",

        Z: () => formatOffset(date, ":"),
        ZZ: () => formatOffset(date, "")
    };

    return pattern.replace(
        TOKEN_PATTERN,
        (match: string, literal?: string) => {
            if (literal !== undefined) {
                return literal;
            }

            return tokens[match]?.() ?? match;
        }
    );
}
