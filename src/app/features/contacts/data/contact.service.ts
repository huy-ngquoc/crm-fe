import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../environments/environment";
import {
    ContactCreationFormRawValue,
    ContactCreationRequest,
    ContactDetailInfo,
    ContactListFilterCriteria,
    ContactPagedModel,
    ContactSelectionFilterCriteria,
    ContactSelectionPagedModel,
    ContactUpdateFormRawValue,
    ContactUpdateRequest,
    LeadSource
} from "./contact.model";
import { map, Observable } from "rxjs";
import { DateUtil } from "../../../shared/utils/date.util";
import { buildListParams, FilterValue } from "../../../shared/utils/http.util";

@Injectable({ providedIn: "root" })
export class ContactService {
    private readonly httpClient = inject(HttpClient);
    private readonly apiUrl = `${environment.apiBaseUrl}/contacts`;

    public findAll(criteria: ContactListFilterCriteria): Observable<ContactPagedModel> {
        const filters: Record<string, FilterValue> = {
            q: criteria.q,
            leadSources: (criteria.leadSources != null) ? Array.from(criteria.leadSources) : criteria.leadSources,
            assignedToIds: criteria.assignedToIds,
            createdFrom: DateUtil.toIsoDateString(criteria.createdFrom),
            createdTo: DateUtil.toIsoDateString(criteria.createdTo),
            updatedFrom: DateUtil.toIsoDateString(criteria.updatedFrom),
            updatedTo: DateUtil.toIsoDateString(criteria.updatedTo),
        };

        const params = buildListParams(criteria, filters);
        return this.httpClient.get<ContactPagedModel>(this.apiUrl, { params });
    }

    public findAllForSelecton(criteria: ContactSelectionFilterCriteria): Observable<ContactSelectionPagedModel> {
        const filters: Record<string, FilterValue> = {
        };

        const params = buildListParams(criteria, filters);
        return this.httpClient.get<ContactSelectionPagedModel>(`${this.apiUrl}/selection`, { params });
    }

    public findById(id: number): Observable<ContactDetailInfo> {
        return this.httpClient.get<ContactDetailInfo>(`${this.apiUrl}/${id}`);
    }

    public countGroupedByLeadSource(): Observable<Record<LeadSource, number>> {
        return this.httpClient.get<Record<LeadSource, number>>(`${this.apiUrl}/lead-sources`);
    }

    public create(formRawValue: ContactCreationFormRawValue): Observable<void> {
        if (formRawValue.assignedToId == null) {
            throw new Error("Assigned User is required");
        }

        const payload: ContactCreationRequest = {
            ...formRawValue,
            assignedToId: formRawValue.assignedToId,
            birthDate: DateUtil.toIsoDateString(formRawValue.birthDate),
        }

        return this.httpClient.post<void>(this.apiUrl, payload);
    }

    public update(id: number, formRawValue: ContactUpdateFormRawValue): Observable<void> {
        if (formRawValue.assignedToId == null) {
            throw new Error("Assigned User is required");
        }

        const payload: ContactUpdateRequest = {
            ...formRawValue,
            assignedToId: formRawValue.assignedToId,
            birthDate: DateUtil.toIsoDateString(formRawValue.birthDate),
        }

        return this.httpClient.put<void>(`${this.apiUrl}/${id}`, payload);
    }
}
