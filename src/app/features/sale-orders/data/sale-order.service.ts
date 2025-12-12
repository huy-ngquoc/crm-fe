import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../environments/environment";
import { Observable } from "rxjs";
import { SaleOrderListFilterCriteria, SaleOrderPagedModel } from "./sale-order.model";
import { DateUtil } from "../../../shared/utils/date.util";

@Injectable({ providedIn: "root" })
export class SaleOrderService {
    private readonly httpClient = inject(HttpClient);
    private readonly apiUrl = `${environment.apiBaseUrl}/sale-orders`;

    public findAll(criteria: SaleOrderListFilterCriteria): Observable<SaleOrderPagedModel> {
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

        type FilterValue = string | number | boolean | (string | number)[] | null | undefined;
        const filters: Record<string, FilterValue> = {
            q: criteria.q,
            assignedToIds: criteria.assignedToIds,
            statuses: criteria.statuses,
            createdFrom: DateUtil.toIsoDateString(criteria.createdFrom),
            createdTo: DateUtil.toIsoDateString(criteria.createdTo),
            updatedFrom: DateUtil.toIsoDateString(criteria.updatedFrom),
            updatedTo: DateUtil.toIsoDateString(criteria.updatedTo),
        };


        for (const [key, value] of Object.entries(filters)) {
            if ((value == null) || (value === "")) {
                continue;
            }

            if (Array.isArray(value)) {
                for (const item of value) {
                    params = params.append(key, item);
                }
            } else {
                params = params.set(key, value);
            }
        }

        return this.httpClient.get<SaleOrderPagedModel>(this.apiUrl, { params });
    }
}