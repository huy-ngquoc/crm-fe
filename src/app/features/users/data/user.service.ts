import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../environments/environment";
import { Observable } from "rxjs";
import { UserDetailInfo, UserPagedResponse } from "./user.model";
import { SortModel } from "../../../shared/models/sort.model";

@Injectable({ providedIn: "root" })
export class UserService {
    private readonly httpClient = inject(HttpClient);
    private readonly apiUrl = `${environment.apiBaseUrl}/users`;

    public findAll(
        page?: number | null,
        size?: number | null,
        q?: string | null,
        roleIds?: number[] | null,
        createdFrom?: string | null,
        createdTo?: string | null,
        updatedFrom?: string | null,
        updatedTo?: string | null,
        sortModel?: SortModel | null,
    ): Observable<UserPagedResponse> {
        let httpParams = new HttpParams();

        if (page != null) {
            httpParams = httpParams.set("page", page);
        }

        if (size != null) {
            httpParams = httpParams.set("size", size);
        }

        if ((q != null) && (q.length > 0)) {
            httpParams = httpParams.set("q", q);
        }

        if ((roleIds != null)) {
            for (const roleId of roleIds) {
                httpParams = httpParams.append("roleIds", roleId);
            }
        }

        if (createdFrom != null) {
            httpParams = httpParams.set("createdFrom", createdFrom);
        }

        if (createdTo != null) {
            httpParams = httpParams.set("createdTo", createdTo);
        }

        if (updatedFrom != null) {
            httpParams = httpParams.set("updatedFrom", updatedFrom);
        }

        if (updatedTo != null) {
            httpParams = httpParams.set("updatedTo", updatedTo);
        }

        if (sortModel != null) {
            const sortParam = `${sortModel.name},${sortModel.asc ? "asc" : "desc"}`;
            httpParams = httpParams.set("sort", sortParam);
        }

        return this.httpClient.get<UserPagedResponse>(
            `${this.apiUrl}`,
            { params: httpParams });
    }

    public findById(id: number): Observable<UserDetailInfo> {
        return this.httpClient.get<UserDetailInfo>(`${this.apiUrl}/${id}`);
    }
}
