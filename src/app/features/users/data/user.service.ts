import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../environments/environment";
import { Observable } from "rxjs";
import { UserCreationRequest, UserDetailInfo, UserCreationFormRawValue, UserListFilterCriteria, UserPagedModel, UserUpdateFormRawValue, UserUpdateRequest, UserChangePasswordFormRawValue, UserChangePasswordRequest, UserSelectionFilterCriteria, UserSelectionPagedModel } from "./user.model";
import { DateUtil } from "../../../shared/utils/date.util";

@Injectable({ providedIn: "root" })
export class UserService {
    private readonly httpClient = inject(HttpClient);
    private readonly apiUrl = `${environment.apiBaseUrl}/users`;

    public findAll(criteria: UserListFilterCriteria): Observable<UserPagedModel> {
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
            roleIds: criteria.roleIds,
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

        return this.httpClient.get<UserPagedModel>(this.apiUrl, { params });
    }

    public findAllForSelecton(criteria: UserSelectionFilterCriteria): Observable<UserSelectionPagedModel> {
        let params = new HttpParams();

        if (criteria.pageIndex != null) {
            params = params.set("page", criteria.pageIndex);
        }

        if (criteria.pageSize != null) {
            params = params.set("size", criteria.pageSize);
        }

        if (criteria.isManager != null) {
            params = params.set("isManager", criteria.isManager);
        }

        if (criteria.sortModel != null) {
            params = params.set("sort", `${criteria.sortModel.name},${criteria.sortModel.asc ? "asc" : "desc"}`);
        }

        type FilterValue = string | number | boolean | (string | number)[] | null | undefined;
        const filters: Record<string, FilterValue> = {
            permissions: criteria.permissions,
            isAssignedToContact: criteria.isAssignedToContact,
            isAssignedToSaleOrder: criteria.isAssignedToSaleOrder,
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
