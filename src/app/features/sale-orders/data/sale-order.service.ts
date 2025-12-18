import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../environments/environment";
import { Observable } from "rxjs";
import { SaleOrderCreationFormRawValue, SaleOrderCreationRequest, SaleOrderDetailinfo, SaleOrderListFilterCriteria, SaleOrderPagedModel, SaleOrderUpdateFormRawValue, SaleOrderUpdateRequest, Status } from "./sale-order.model";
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

    public create(formRawValue: SaleOrderCreationFormRawValue): Observable<void> {
        if (formRawValue.contactId == null) {
            throw new Error("Contact is required");
        }

        if (formRawValue.assignedToId == null) {
            throw new Error("Assigned User is required");
        }

        const payload: SaleOrderCreationRequest = {
            ...formRawValue,
            contactId: formRawValue.contactId,
            assignedToId: formRawValue.assignedToId
        }

        return this.httpClient.post<void>(this.apiUrl, payload);
    }

    public countGroupedByStatus(): Observable<Record<Status, number>> {
        return this.httpClient.get<Record<Status, number>>(`${this.apiUrl}/statuses`);
    }

    public update(id: number, formRawValue: SaleOrderUpdateFormRawValue): Observable<void> {
        if (formRawValue.contactId == null) {
            throw new Error("Contact is required");
        }

        if (formRawValue.assignedToId == null) {
            throw new Error("Assigned User is required");
        }

        const payload: SaleOrderUpdateRequest = {
            ...formRawValue,
            contactId: formRawValue.contactId,
            assignedToId: formRawValue.assignedToId
        }

        return this.httpClient.put<void>(`${this.apiUrl}/${id}`, payload);
    }
}