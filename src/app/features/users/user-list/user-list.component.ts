import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal, viewChild } from "@angular/core";
import { MatTableModule } from "@angular/material/table";
import { MatSort, MatSortModule, Sort } from "@angular/material/sort";
import { TextOrPipe } from "../../../shared/pipes/text-or.pipe";
import { UserService } from "../data/user.service";
import { MatPaginator, MatPaginatorModule, PageEvent } from "@angular/material/paginator";
import { catchError, debounceTime, distinctUntilChanged, finalize, map, merge, of, shareReplay, startWith, Subject, switchMap } from "rxjs";
import { FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";
import { MatInputModule } from "@angular/material/input";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatTooltipModule } from "@angular/material/tooltip";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatSelectModule } from "@angular/material/select";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatNativeDateModule } from "@angular/material/core";
import { LoadingIndicator } from "../../../core/layouts/components/loading-indicator/loading-indicator.component";
import { toSignal } from "@angular/core/rxjs-interop";
import { toSortModel } from "../../../shared/models/sort.model";
import { defaultPageSize, defaultPageSizeOptions } from "../../../shared/models/pagination.model";
import { ScrollNearEndDirective } from "../../../core/directives/scroll-near-end.directive";
import { RoleBasicInfo, RoleListFilterCriteria } from "../../roles/data/role.model";
import { RoleService } from "../../roles/data/role.service";

@Component({
    standalone: true,
    templateUrl: "user-list.component.html",
    imports: [
        CommonModule,
        RouterLink,
        ReactiveFormsModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatInputModule,
        MatFormFieldModule,
        MatButtonModule,
        MatIconModule,
        TextOrPipe,
        MatTooltipModule,
        MatSelectModule,
        MatNativeDateModule,
        MatDatepickerModule,
        LoadingIndicator,
        ScrollNearEndDirective,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserListComponent implements OnInit {
    private readonly userService = inject(UserService);
    private readonly roleService = inject(RoleService);

    protected readonly displayedColumns: readonly string[] = [
        "id", "fullName", "username", "email", "salutation", "role", "jobTitle", "managedBy", "createdAt", "updatedAt", "actions"];
    protected readonly pageSizeOptions = defaultPageSizeOptions;

    protected readonly filterForm = new FormGroup({
        q: new FormControl(""),
        roleIds: new FormControl<number[]>([]),
        createdFrom: new FormControl<Date | null>(null),
        createdTo: new FormControl<Date | null>(null),
        updatedFrom: new FormControl<Date | null>(null),
        updatedTo: new FormControl<Date | null>(null),
    });

    private readonly pageEvent$ = new Subject<PageEvent>();
    private readonly sortEvent$ = new Subject<Sort>();
    private readonly enterSearch$ = new Subject<void>();

    protected readonly roleList = signal<RoleBasicInfo[]>([]);
    protected readonly isRoleLoading = signal(false);
    private isRoleLastPage = false;
    private readonly roleFilterCriteria: RoleListFilterCriteria = {
        pageIndex: 0,
        pageSize: 20,
        sortModel: { name: "name", asc: true },
    };

    protected readonly paginator = viewChild(MatPaginator);
    protected readonly sort = viewChild(MatSort);

    private readonly usersResource$ = merge(
        merge(
            this.filterForm.valueChanges.pipe(debounceTime(500), distinctUntilChanged()),
            this.enterSearch$,
            this.sortEvent$,
        ).pipe(map(() => ({ resetPage: true, pageEvent: null as PageEvent | null }))),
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

            const { q, roleIds, createdFrom, createdTo, updatedFrom, updatedTo } = this.filterForm.getRawValue();
            const sort = this.sort();
            const sortModel = toSortModel(sort?.active, sort?.direction);

            return this.userService.findAll({
                pageIndex,
                pageSize,
                q,
                roleIds,
                createdFrom,
                createdTo,
                updatedFrom,
                updatedTo,
                sortModel,
            }).pipe(
                catchError(() => of(null)),
            );
        }),
        shareReplay(1),
    );

    protected readonly apiResult = toSignal(this.usersResource$, { initialValue: null });
    protected readonly dataSource = computed(() => this.apiResult()?._embedded?.users ?? []);
    protected readonly totalElements = computed(() => this.apiResult()?.page.totalElements ?? 0);
    protected readonly pageIndex = computed(() => this.apiResult()?.page.number ?? 0);
    protected readonly pageSize = computed(() => this.apiResult()?.page.size ?? defaultPageSize);

    protected onPageChange(event: PageEvent) {
        this.pageEvent$.next(event);
    }

    protected onSortChange(sort: Sort) {
        this.sortEvent$.next(sort);
    }

    protected onEnterSearch() {
        this.enterSearch$.next();
    }

    protected clearControl(controlName: keyof typeof this.filterForm.controls) {
        this.filterForm.controls[controlName].setValue(null);
    }

    protected onScrollRoleListNearEnd() {
        this.loadRoles();
    }

    public ngOnInit(): void {
        this.loadRoles();
    }

    private loadRoles() {
        // 2. GUARD: Nếu đang loading hoặc đã hết trang -> Dừng ngay
        if (this.isRoleLoading() || this.isRoleLastPage) {
            return;
        }

        // 3. Set loading = true
        this.isRoleLoading.set(true);

        this.roleService.findAll(this.roleFilterCriteria)
            .pipe(
                finalize(() => this.isRoleLoading.set(false))
            )
            .subscribe({
                next: res => {
                    const newRoles = res._embedded?.roles ?? [];

                    if (res.page && res.page.number >= res.page.totalPages - 1) {
                        this.isRoleLastPage = true;
                    }

                    if (!this.isRoleLastPage) {
                        this.roleFilterCriteria.pageIndex = (this.roleFilterCriteria.pageIndex ?? 0) + 1;
                    }

                    this.roleList.update(current => [...current, ...newRoles]);
                },
                error: (err) => {
                    console.error(err);
                }
            });
    }
}
