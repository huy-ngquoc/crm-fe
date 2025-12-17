import { Pipe, PipeTransform } from "@angular/core";
import { StringUtil } from "../utils/string.util";

@Pipe({
    name: "textOr",
    standalone: true,
})
export class TextOrPipe implements PipeTransform {
    transform(value: string | null | undefined, fallback: string): string {
        return StringUtil.textOr(value, fallback);
    }
}
