import { MatSort, SortDirection } from "@angular/material/sort";
import { dir } from "console";

export type SortModel = {
    name: string,
    asc: boolean,
}

export function toSortModel(active: string | null | undefined, direction: SortDirection | null | undefined): SortModel | null {
    if ((active == null) || (direction == null) || (direction === "")) {
        return null;
    }

    return {
        name: active,
        asc: direction === "asc",
    };
}
