import { formatDate } from "@angular/common";
import { StringUtil } from "./string.util";

export class DateUtil {
    public static toIsoDateString(date: Date | null | undefined): string | null {
        if (date == null) {
            return null;
        }

        return formatDate(date, "yyyy-MM-dd", "en-GB");
    }

    public static toDisplayDateTime(date: Date | null | undefined): string | null {
        if (date == null) {
            return null;
        }

        return formatDate(date, "dd/MM/yyyy HH:mm:ss", "en-GB");
    }

    static fromIsoDateString(dateStr: string | null | undefined): Date | null {
        if (!StringUtil.hasText(dateStr)) {
            return null;
        }

        const [year, month, day] = dateStr.split("-").map(Number);

        return new Date(year, month - 1, day);
    }
}
