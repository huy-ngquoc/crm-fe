import { formatDate } from "@angular/common";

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
}
