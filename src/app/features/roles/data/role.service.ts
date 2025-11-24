import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../environments/environment";
import { RoleBasicInfo, RoleDetailInfo, RoleListFilterCriteria, RolePagedModel, RoleSimplePagedModel } from "./role.model";
import { map, Observable, tap } from "rxjs";
import { Permission } from "../../../core/enums/permission.enum";

@Injectable({ providedIn: "root" })
export class RoleService {
    private readonly httpClient = inject(HttpClient);
    private readonly apiUrl = `${environment.apiBaseUrl}/roles`;

    public findAll(criteria: RoleListFilterCriteria): Observable<RolePagedModel> {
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

        return this.httpClient.get<RolePagedModel>(this.apiUrl, { params }).pipe(
            map(pagedModel => {
                const rawRoles = pagedModel._embedded?.roles;
                if (rawRoles == null) {
                    return pagedModel;
                }

                const processedRoles = rawRoles.map(role => ({
                    ...role,
                    permissions: new Set(role.permissions),
                }));

                return {
                    ...pagedModel,
                    _embedded: {
                        ...pagedModel._embedded,
                        roles: processedRoles,
                    },
                };
            }),
        );
    }

    public findAllSimple(criteria: RoleListFilterCriteria): Observable<RoleSimplePagedModel> {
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

        return this.httpClient.get<RoleSimplePagedModel>(this.apiUrl, { params });
    }

    public findById(id: number): Observable<RoleDetailInfo> {
        return this.httpClient.get<RoleDetailInfo>(`${this.apiUrl}/${id}`).pipe(
            map(detailInfo => {
                return {
                    ...detailInfo,
                    permissions: new Set(detailInfo.permissions),
                };
            }),
        );
    }
}
