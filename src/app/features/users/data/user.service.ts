import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../environments/environment";
import { Observable } from "rxjs";
import { UserCreationRequest, UserDetailInfo, UserCreationFormRawValue, UserListFilterCriteria, UserPagedModel, UserUpdateFormRawValue, UserUpdateRequest, UserChangePasswordFormRawValue, UserChangePasswordRequest, UserSelectionFilterCriteria, UserSelectionPagedModel } from "./user.model";
import { DateUtil } from "../../../shared/utils/date.util";
import { buildListParams, FilterValue } from "../../../shared/utils/http.util";

@Injectable({ providedIn: "root" })
export class UserService {
    private readonly httpClient = inject(HttpClient);
    private readonly apiUrl = `${environment.apiBaseUrl}/users`;

    public findAll(criteria: UserListFilterCriteria): Observable<UserPagedModel> {
        const filters: Record<string, FilterValue> = {
            q: criteria.q,
            roleIds: criteria.roleIds,
            createdFrom: DateUtil.toIsoDateString(criteria.createdFrom),
            createdTo: DateUtil.toIsoDateString(criteria.createdTo),
            updatedFrom: DateUtil.toIsoDateString(criteria.updatedFrom),
            updatedTo: DateUtil.toIsoDateString(criteria.updatedTo),
        };

        const params = buildListParams(criteria, filters);
        return this.httpClient.get<UserPagedModel>(this.apiUrl, { params });
    }

    public findAllForSelecton(criteria: UserSelectionFilterCriteria): Observable<UserSelectionPagedModel> {
        const filters: Record<string, FilterValue> = {
            permissions: criteria.permissions,
            isManager: criteria.isManager,
            isAssignedToContact: criteria.isAssignedToContact,
            isAssignedToSaleOrder: criteria.isAssignedToSaleOrder,
        };

        const params = buildListParams(criteria, filters);
        return this.httpClient.get<UserSelectionPagedModel>(`${this.apiUrl}/selection`, { params });
    }

    public checkUsernameUnique(username: string, excludeId?: number | null): Observable<boolean> {
        return this.httpClient.post<boolean>(`${this.apiUrl}/check-username`, {
            username,
            excludeId,
        });
    }

    public checkEmailUnique(email: string, excludeId?: number | null): Observable<boolean> {
        return this.httpClient.post<boolean>(`${this.apiUrl}/check-email`, {
            email,
            excludeId
        });
    }

    public findById(id: number): Observable<UserDetailInfo> {
        return this.httpClient.get<UserDetailInfo>(`${this.apiUrl}/${id}`);
    }

    public checkUserExists(id: number): Observable<boolean> {
        return this.httpClient.get<boolean>(`${this.apiUrl}/${id}/exists`);
    }

    public create(formRawValue: UserCreationFormRawValue): Observable<void> {
        const payload: UserCreationRequest = {
            ...formRawValue,
            birthDate: DateUtil.toIsoDateString(formRawValue.birthDate),
            hiringDate: DateUtil.toIsoDateString(formRawValue.hiringDate),
            terminationDate: DateUtil.toIsoDateString(formRawValue.terminationDate),
        };

        return this.httpClient.post<void>(`${this.apiUrl}`, payload);
    }

    public update(id: number, formRawValue: UserUpdateFormRawValue): Observable<void> {
        const payload: UserUpdateRequest = {
            ...formRawValue,
            birthDate: DateUtil.toIsoDateString(formRawValue.birthDate),
            hiringDate: DateUtil.toIsoDateString(formRawValue.hiringDate),
            terminationDate: DateUtil.toIsoDateString(formRawValue.terminationDate),
        };

        return this.httpClient.put<void>(`${this.apiUrl}/${id}`, payload);
    }

    public changePassword(id: number, formRawValue: UserChangePasswordFormRawValue): Observable<void> {
        const payload: UserChangePasswordRequest = {
            ...formRawValue,
        };

        return this.httpClient.put<void>(`${this.apiUrl}/${id}/password`, payload);
    }
}
