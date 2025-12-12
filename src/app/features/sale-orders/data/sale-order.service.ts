import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../environments/environment";
import { Observable } from "rxjs";
import { SaleOrderDetailinfo, SaleOrderListFilterCriteria, SaleOrderPagedModel } from "./sale-order.model";
import { DateUtil } from "../../../shared/utils/date.util";
import { buildListParams, FilterValue } from "../../../shared/utils/http.util";

@Injectable({ providedIn: "root" })
export class SaleOrderService {
    private readonly httpClient = inject(HttpClient);
    private readonly apiUrl = `${environment.apiBaseUrl}/sale-orders`;

    public findAll(criteria: SaleOrderListFilterCriteria): Observable<SaleOrderPagedModel> {
        const filters: Record<string, FilterValue> = {
            q: criteria.q,
            assignedToIds: criteria.assignedToIds,
            statuses: criteria.statuses,
            createdFrom: DateUtil.toIsoDateString(criteria.createdFrom),
            createdTo: DateUtil.toIsoDateString(criteria.createdTo),
            updatedFrom: DateUtil.toIsoDateString(criteria.updatedFrom),
            updatedTo: DateUtil.toIsoDateString(criteria.updatedTo),
        };

        const params = buildListParams(criteria, filters);
        return this.httpClient.get<SaleOrderPagedModel>(this.apiUrl, { params });
    }

    public findById(id: number): Observable<SaleOrderDetailinfo> {
        return this.httpClient.get<SaleOrderDetailinfo>(`${this.apiUrl}/${id}`);
    }
}