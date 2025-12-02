import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../environments/environment";
import {
    RoleCreationFormRawValue,
    RoleCreationRequest,
    RoleDetailInfo,
    RoleListFilterCriteria,
    RolePagedModel,
    RoleSelectionFilterCriteria,
    RoleSelectionPagedModel,
    RoleUpdateFormRawValue,
    RoleUpdateRequest,
} from "./role.model";
import { map, Observable } from "rxjs";
import { Permission } from "../../../core/enums/permission.enum";

@Injectable({ providedIn: "root" })
export class RoleService {
    private readonly httpClient = inject(HttpClient);
    private readonly apiUrl = `${environment.apiBaseUrl}/roles`;

    public readonly permissionMap = {
        usersManagement: Permission.USERS_MANAGEMENT,
        rolesManagement: Permission.ROLES_MANAGEMENT,
        contactsManagement: Permission.CONTACTS_MANAGEMENT,
        salesManagement: Permission.SALES_MANAGEMENT,
        systemConfiguration: Permission.SYSTEM_CONFIGURATION,
    } as const;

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

    public findAllForSelection(criteria: RoleSelectionFilterCriteria): Observable<RoleSelectionPagedModel> {
        let params = new HttpParams();

        if (criteria.pageIndex != null) {
            params = params.set("page", criteria.pageIndex);
        } 4

        if (criteria.pageSize != null) {
            params = params.set("size", criteria.pageSize);
        }

        if (criteria.sortModel != null) {
            params = params.set("sort", `${criteria.sortModel.name},${criteria.sortModel.asc ? "asc" : "desc"}`);
        }

        return this.httpClient.get<RoleSelectionPagedModel>(`${this.apiUrl}/selection`, { params });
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

    public checkCodeUnique(code: string, excludeId?: number | null): Observable<boolean> {
        return this.httpClient.post<boolean>(`${this.apiUrl}/check-code`, {
            code,
            excludeId,
        });
    }

    public create(formRawValue: RoleCreationFormRawValue): Observable<void> {
        let permissions: Permission[] = [];

        for (const key of Object.keys(this.permissionMap)) {
            if (formRawValue[key as keyof typeof formRawValue]) {
                permissions = [...permissions, this.permissionMap[key as keyof typeof this.permissionMap]];
            }
        }

        const payload: RoleCreationRequest = {
            code: formRawValue.code,
            permissions,
        };

        return this.httpClient.post<void>(this.apiUrl, payload);
    }

    public update(id: number, formRawValue: RoleUpdateFormRawValue): Observable<void> {
        let permissions: Permission[] = [];

        for (const key of Object.keys(this.permissionMap)) {
            if (formRawValue[key as keyof typeof formRawValue]) {
                permissions = [...permissions, this.permissionMap[key as keyof typeof this.permissionMap]];
            }
        }

        const payload: RoleUpdateRequest = {
            code: formRawValue.code,
            permissions,
        };

        return this.httpClient.put<void>(`${this.apiUrl}/${id}`, payload);
    }

    public checkDeletable(id: number): Observable<boolean> {
        return this.httpClient.get<boolean>(`${this.apiUrl}/${id}/is-deletable`);
    }

    public deleteById(id: number): Observable<void> {
        return this.httpClient.delete<void>(`${this.apiUrl}/${id}`);
    }
}
