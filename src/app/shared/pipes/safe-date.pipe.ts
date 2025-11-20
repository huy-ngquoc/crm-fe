import { Pipe, PipeTransform, inject, LOCALE_ID } from "@angular/core";
import { DatePipe } from "@angular/common";

type DateInput = string | number | Date | null | undefined;

@Pipe({
    name: "safeDate",
    standalone: true,
})
export class SafeDatePipe implements PipeTransform {
    private readonly locale = inject(LOCALE_ID);

    transform(value: DateInput, format = "mediumDate"): string | null {
        if ((value == null) || (value === "")) {
            return null;
        }

        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            console.warn(`SafeDatePipe: Invalid date value: "${value}"`);
            return null;
        }

        return new DatePipe(this.locale).transform(value, format);
    }
}
