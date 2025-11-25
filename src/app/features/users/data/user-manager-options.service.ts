import { inject, Injectable, signal } from "@angular/core";
import { UserService } from "./user.service";
import { UserListFilterCriteria, UserSimpleInfo } from "./user.model";
import { finalize } from "rxjs";

@Injectable()
export class UserManagerOptionsService {
    private readonly useService = inject(UserService);

    private readonly _userList = signal<UserSimpleInfo[]>([]);
    private readonly _isLoading = signal(false);

    public readonly userList = this._userList.asReadonly();
    public readonly isLoading = this._isLoading.asReadonly();

    private isLastPage = false;
    private readonly filterCriteria: UserListFilterCriteria = {
        pageIndex: 0,
        pageSize: 20,
        isManager: true,
    };

    public loadNextUsers() {
        if (this._isLoading() || this.isLastPage) {
            return;
        }

        this._isLoading.set(true);

        this.useService.findAll(this.filterCriteria)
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
