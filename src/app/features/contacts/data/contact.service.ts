import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../environments/environment";
import { AssigneeFilterCriteria, ContactCreationFormRawValue, ContactCreationRequest, ContactDetailInfo, ContactListFilterCriteria, ContactPagedModel, ContactUpdateFormRawValue, ContactUpdateRequest } from "./contact.model";
import { Observable } from "rxjs";
import { DateUtil } from "../../../shared/utils/date.util";
import { UserSelectionPagedModel } from "../../users/data/user.model";

@Injectable({ providedIn: "root" })
export class ContactService {
    private readonly httpClient = inject(HttpClient);
    private readonly apiUrl = `${environment.apiBaseUrl}/contacts`;

    public findAll(criteria: ContactListFilterCriteria): Observable<ContactPagedModel> {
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
            leadSources: (criteria.leadSources != null) ? Array.from(criteria.leadSources) : criteria.leadSources,
            assignedToIds: criteria.assignedToIds,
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

        return this.httpClient.get<ContactPagedModel>(this.apiUrl, { params });
    }

    public findById(id: number): Observable<ContactDetailInfo> {
        return this.httpClient.get<ContactDetailInfo>(`${this.apiUrl}/${id}`);
    }

    public findAllAssigneesForSelection(criteria: AssigneeFilterCriteria): Observable<UserSelectionPagedModel> {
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

        return this.httpClient.get<UserSelectionPagedModel>(`${this.apiUrl}/assignees`, { params });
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

        return this.httpClient.post<void>(`${this.apiUrl}`, payload);
    }

    public update(id: number, formRawValue: ContactUpdateFormRawValue): Observable<void> {
        const payload: ContactUpdateRequest = {
            ...formRawValue,
            birthDate: DateUtil.toIsoDateString(formRawValue.birthDate),
        }

        return this.httpClient.put<void>(`${this.apiUrl}`, payload);
    }
}
