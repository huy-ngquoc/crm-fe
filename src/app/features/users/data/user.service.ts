import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../environments/environment";
import { Observable } from "rxjs";
import { UserCreationRequest, UserDetailInfo, UserFormRawValue, UserListFilterCriteria, UserPagedModel } from "./user.model";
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

        if (criteria.isManager != null) {
            params = params.set("isManager", criteria.isManager);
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

    public findById(id: number): Observable<UserDetailInfo> {
        return this.httpClient.get<UserDetailInfo>(`${this.apiUrl}/${id}`);
    }

    public checkUsernameUnique(username: string): Observable<boolean> {
        return this.httpClient.post<boolean>(`${this.apiUrl}/check-username`, { username });
    }

    public checkEmailUnique(email: string): Observable<boolean> {
        return this.httpClient.post<boolean>(`${this.apiUrl}/check-email`, { email });
    }

    public create(formRawValue: UserFormRawValue): Observable<void> {
        const payload: UserCreationRequest = {
            ...formRawValue,
            birthDate: DateUtil.toIsoDateString(formRawValue.birthDate),
            hiringDate: DateUtil.toIsoDateString(formRawValue.hiringDate),
            terminationDate: DateUtil.toIsoDateString(formRawValue.terminationDate),
        };

        return this.httpClient.post<void>(`${this.apiUrl}`, payload);
    }

}
