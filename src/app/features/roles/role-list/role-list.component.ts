import { ChangeDetectionStrategy, Component, computed, inject, viewChild } from "@angular/core";
import { RoleService } from "../data/role.service";
import { defaultPageSize, defaultPageSizeOptions } from "../../../shared/models/pagination.model";
import { MatPaginator, MatPaginatorModule, PageEvent } from "@angular/material/paginator";
import { MatSort, MatSortModule, Sort } from "@angular/material/sort";
import { catchError, map, merge, of, shareReplay, startWith, Subject, switchMap } from "rxjs";
import { toSortModel } from "../../../shared/models/sort.model";
import { toSignal } from "@angular/core/rxjs-interop";
import { LoadingIndicator } from "../../../core/layouts/components/loading-indicator/loading-indicator.component";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";
import { MatTable, MatTableModule } from "@angular/material/table";
import { MatInputModule } from "@angular/material/input";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatTooltipModule } from "@angular/material/tooltip";
import { MatSelectModule } from "@angular/material/select";
import { Permission } from "../../../core/enums/permission.enum";

@Component({
    standalone: true,
    templateUrl: "role-list.component.html",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        RouterLink,
        MatTable,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatInputModule,
        MatFormFieldModule,
        MatButtonModule,
        MatIconModule,
        MatTooltipModule,
        MatSelectModule,
        LoadingIndicator,
    ],
})
export class RoleListComponent {
    private readonly roleService = inject(RoleService);
    protected readonly Permission = Permission;

    protected readonly displayedColumns: readonly string[] = [
        "id", "code", "usersManagement", "rolesManagement", "contactsManagement", "contactsExecution", "salesManagement", "salesExecution", "systemConfiguration", "actions"];
    protected readonly pageSizeOptions = defaultPageSizeOptions;

    private readonly pageEvent$ = new Subject<PageEvent>();
    private readonly sortEvent$ = new Subject<Sort>();

    protected readonly paginator = viewChild(MatPaginator);
    protected readonly sort = viewChild(MatSort);

    private readonly rolesResource$ = merge(
        this.sortEvent$.pipe(map(() => ({ resetPage: true, pageEvent: null as PageEvent | null }))),
        this.pageEvent$.pipe(map(pageEvent => ({ resetPage: false, pageEvent }))),
    ).pipe(
        startWith({ resetPage: true, pageEvent: null }),
        switchMap(event => {
            const currentPaginator = this.paginator();
            let pageIndex = 0;
            let pageSize = defaultPageSize;

            if ((!event.resetPage) && (event.pageEvent != null)) {
                pageIndex = event.pageEvent.pageIndex;
                pageSize = event.pageEvent.pageSize;
            } else if (currentPaginator != null) {
                currentPaginator.pageIndex = 0;
                pageSize = currentPaginator.pageSize;
            } else {
                // Do nothing.
            }

            const sort = this.sort();
            const sortModel = toSortModel(sort?.active, sort?.direction);

            return this.roleService.findAll({
                pageIndex,
                pageSize,
                sortModel,
            }).pipe(
                catchError(() => of(null)),
            );
        }),
        shareReplay(1),
    );

    protected readonly apiResult = toSignal(this.rolesResource$, { initialValue: null });
    protected readonly dataSource = computed(() => this.apiResult()?._embedded?.roles ?? []);
    protected readonly totalElements = computed(() => this.apiResult()?.page.totalElements ?? 0);
    protected readonly pageIndex = computed(() => this.apiResult()?.page.number ?? 0);
    protected readonly pageSize = computed(() => this.apiResult()?.page.size ?? defaultPageSize);

    protected onPageChange(event: PageEvent) {
        this.pageEvent$.next(event);
    }

    protected onSortChange(sort: Sort) {
        this.sortEvent$.next(sort);
    }
}
