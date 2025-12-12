import { HttpParams } from "@angular/common/http";
import { SortModel } from "../models/sort.model";

export interface PaginationCriteria {
    pageIndex?: number | null;
    pageSize?: number | null;
    sortModel?: SortModel | null;
}

export type FilterValue = string | number | boolean | (string | number)[] | null | undefined;

export function buildListParams(
    criteria: PaginationCriteria,
    filters: Record<string, FilterValue>
): HttpParams {
    let params = new HttpParams();

    if (criteria.pageIndex != null) {
        params = params.set("page", criteria.pageIndex);
    }

    if (criteria.pageSize != null) {
        params = params.set("size", criteria.pageSize);
    }

    if (criteria.sortModel != null) {
        params = params.set("sort", `${criteria.sortModel.name},${criteria.sortModel.asc ? "asc" : "desc"}`);
    }

    for (const [key, value] of Object.entries(filters)) {
        if (value == null || value === "") {
            continue;
        }

        if (Array.isArray(value)) {
            if (value.length > 0) {
                params = params.set(key, value.join(","));
            }
        } else {
            params = params.set(key, value.toString());
        }
    }

    return params;
}