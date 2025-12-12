import { Inject, inject, Injectable, Optional, signal } from "@angular/core";
import { InjectionToken } from '@angular/core';
import { UserService } from "./user.service";
import { UserSelectionFilterCriteria, UserInfoForSelection as UserInfoForSelection } from "./user.model";
import { finalize } from "rxjs";
import { Permission } from "../../../core/enums/permission.enum";

@Injectable()
export class UserOptionsService {
    public static readonly USER_PERMISSIONS_TOKEN = new InjectionToken<Permission[]>("USER_PERMISSIONS_TOKEN");
    public static readonly IS_MANAGER_TOKEN = new InjectionToken<boolean>("IS_MANAGER_TOKEN");
    public static readonly IS_ASSIGNED_TO_CONTACT = new InjectionToken<boolean>("IS_ASSIGNED_TO_CONTACT");
    public static readonly IS_ASSIGNED_TO_SALE_ORDER = new InjectionToken<boolean>("IS_ASSIGNED_TO_SALE_ORDER");

    private readonly useService = inject(UserService);

    private readonly _userList = signal<UserInfoForSelection[]>([]);
    private readonly _isLoading = signal(false);

    public readonly userList = this._userList.asReadonly();
    public readonly isLoading = this._isLoading.asReadonly();

    private isLastPage = false;
    private readonly filterCriteria: UserSelectionFilterCriteria = {
        pageIndex: 0,
        pageSize: 20,
    };

    public constructor(
        @Optional() @Inject(UserOptionsService.USER_PERMISSIONS_TOKEN) permissions?: Permission[] | null,
        @Optional() @Inject(UserOptionsService.IS_MANAGER_TOKEN) isManager?: boolean | null,
        @Optional() @Inject(UserOptionsService.IS_ASSIGNED_TO_CONTACT) isAssignedToContact?: boolean | null,
        @Optional() @Inject(UserOptionsService.IS_ASSIGNED_TO_SALE_ORDER) isAssignedToSaleOrder?: boolean | null,) {
        this.filterCriteria.permissions = permissions;
        this.filterCriteria.isManager = isManager;
        this.filterCriteria.isAssignedToContact = isAssignedToContact;
        this.filterCriteria.isAssignedToSaleOrder = isAssignedToSaleOrder;
    }

    public loadNextUsers() {
        if (this._isLoading() || this.isLastPage) {
            return;
        }

        this._isLoading.set(true);

        this.useService.findAllForSelecton(this.filterCriteria)
            .pipe(
                finalize(() => this._isLoading.set(false)),
            )
            .subscribe({
                next: res => {
                    const newUsers = res._embedded?.users ?? [];

                    if ((res.page != null) &&
                        (res.page.number >= (res.page.totalPages - 1))) {
                        this.isLastPage = true;
                    }

                    if (!this.isLastPage) {
                        this.filterCriteria.pageIndex = (this.filterCriteria.pageIndex ?? 0) + 1;
                    }

                    this._userList.update(current => [...current, ...newUsers]);
                },
                error: err => {
                    console.error("Error loading roles:", err);
                },
            });
    }

    public reset() {
        this._userList.set([]);
        this.isLastPage = false;
        this.filterCriteria.pageIndex = 0;
        this.loadNextUsers();
    }
}
