import { ChangeDetectionStrategy, Component, computed, inject, OnInit, viewChild } from "@angular/core";
import { MatTableModule } from "@angular/material/table";
import { MatSort, MatSortModule, Sort } from "@angular/material/sort";
import { TextOrPipe } from "../../../shared/pipes/text-or.pipe";
import { UserService } from "../data/user.service";
import { MatPaginator, MatPaginatorModule, PageEvent } from "@angular/material/paginator";
import { catchError, debounceTime, distinctUntilChanged, map, merge, of, shareReplay, startWith, Subject, switchMap } from "rxjs";
import { FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";
import { MatInputModule } from "@angular/material/input";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatTooltipModule } from "@angular/material/tooltip";
import { MatSelectModule } from "@angular/material/select";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatNativeDateModule } from "@angular/material/core";
import { LoadingIndicator } from "../../../core/layouts/components/loading-indicator/loading-indicator.component";
import { toSignal } from "@angular/core/rxjs-interop";
import { toSortModel } from "../../../shared/models/sort.model";
import { defaultPageSize, defaultPageSizeOptions } from "../../../shared/models/pagination.model";
import { ScrollNearEndDirective } from "../../../core/directives/scroll-near-end.directive";
import { RoleOptionsService } from "../../roles/data/role-options.service";
import { PlatformService } from "../../../core/services/platform.service";

@Component({
    standalone: true,
    templateUrl: "user-list.component.html",
    changeDetection: ChangeDetectionStrategy.OnPush,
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
    providers: [
        RoleOptionsService,
    ],
})
export class UserListComponent implements OnInit {
    private readonly userService = inject(UserService);

    protected readonly platformService = inject(PlatformService);
    protected readonly roleOptionsService = inject(RoleOptionsService);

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

    public ngOnInit(): void {
        //      this.roleOptionsService.loadNextRoles();
    }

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
}
