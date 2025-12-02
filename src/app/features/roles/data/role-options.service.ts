import { Injectable, inject, signal } from "@angular/core";
import { finalize } from "rxjs";
import { RoleService } from "./role.service";
import { RoleInfoForSelection, RoleSelectionFilterCriteria } from "./role.model";

@Injectable()
export class RoleOptionsService {
    private readonly roleService = inject(RoleService);

    private readonly _roleList = signal<RoleInfoForSelection[]>([]);
    private readonly _isLoading = signal(false);

    public readonly roleList = this._roleList.asReadonly();
    public readonly isLoading = this._isLoading.asReadonly();

    private isLastPage = false;
    private readonly filterCriteria: RoleSelectionFilterCriteria = {
        pageIndex: 0,
        pageSize: 20,
    };

    public loadNextRoles() {
        if (this._isLoading() || this.isLastPage) {
            return;
        }

        this._isLoading.set(true);

        this.roleService.findAllForSelection(this.filterCriteria)
            .pipe(
                finalize(() => this._isLoading.set(false)),
            )
            .subscribe({
                next: res => {
                    const newRoles = res._embedded?.roles ?? [];

                    if ((res.page != null) &&
                        (res.page.number >= (res.page.totalPages - 1))) {
                        this.isLastPage = true;
                    }

                    if (!this.isLastPage) {
                        this.filterCriteria.pageIndex = (this.filterCriteria.pageIndex ?? 0) + 1;
                    }

                    this._roleList.update(current => [...current, ...newRoles]);
                },
                error: err => {
                    console.error("Error loading roles:", err);
                },
            });
    }

    public reset() {
        this._roleList.set([]);
        this.isLastPage = false;
        this.filterCriteria.pageIndex = 0;
        this.loadNextRoles();
    }
}
