import { ChangeDetectionStrategy, Component, computed, inject, viewChild } from "@angular/core";
import { SaleOrderService } from "../data/sale-order.service";
import { PlatformService } from "../../../core/services/platform.service";
import { UserOptionsService } from "../../users/data/user-options.service";
import { defaultPageSize, defaultPageSizeOptions } from "../../../shared/models/pagination.model";
import { Status, statusList } from "../data/sale-order.model";
import { FormGroup, FormControl, ReactiveFormsModule } from "@angular/forms";
import { PageEvent, MatPaginator, MatPaginatorModule } from "@angular/material/paginator";
import { Sort, MatSort, MatSortModule } from "@angular/material/sort";
import { catchError, debounceTime, distinctUntilChanged, map, merge, of, shareReplay, startWith, Subject, switchMap } from "rxjs";
import { toSortModel } from "../../../shared/models/sort.model";
import { toSignal } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { LoadingIndicator } from "../../../core/layouts/components/loading-indicator/loading-indicator.component";
import { MatButtonModule } from "@angular/material/button";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatSelectModule } from "@angular/material/select";
import { MatTableModule } from "@angular/material/table";
import { MatTooltipModule } from "@angular/material/tooltip";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { ScrollNearEndDirective } from "../../../core/directives/scroll-near-end.directive";

@Component({
    standalone: true,
    templateUrl: "sale-order-list.component.html",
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
        MatTooltipModule,
        MatSelectModule,
        MatDatepickerModule,
        LoadingIndicator,
        ScrollNearEndDirective,
    ],
    providers: [
        UserOptionsService,
        { provide: UserOptionsService.IS_ASSIGNED_TO_SALE_ORDER, useValue: true }
    ]
})
export class SaleOrderListComponent {
    private readonly activatedRoute = inject(ActivatedRoute);

    private readonly saleOrderService = inject(SaleOrderService);

    protected readonly platformService = inject(PlatformService);
    protected readonly assigneeOptionsService = inject(UserOptionsService);

    protected readonly displayedColumns: readonly string[] = [
        "id", "subject", "contactName", "status", "total", "assignedTo", "createdAt", "updatedAt", "actions"];
    protected readonly pageSizeOptions = defaultPageSizeOptions;

    protected readonly statusList = statusList;

    protected readonly filterForm = new FormGroup({
        q: new FormControl<string | null>(null),
        assignedToIds: new FormControl<number[] | null>(null),
        statuses: new FormControl<Status[] | null>(this.getInitialStatuses()),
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

    private readonly saleOrdersResource$ = merge(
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

            const { q, assignedToIds, statuses, createdFrom, createdTo, updatedFrom, updatedTo } = this.filterForm.getRawValue();
            const sort = this.sort();
            const sortModel = toSortModel(sort?.active, sort?.direction);

            return this.saleOrderService.findAll({
                pageIndex,
                pageSize,
                q,
                assignedToIds,
                statuses,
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

    protected readonly apiResult = toSignal(this.saleOrdersResource$, { initialValue: null });
    protected readonly dataSource = computed(() => this.apiResult()?._embedded?.saleOrders ?? []);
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

    private getInitialStatuses(): Status[] | null {
        const source = this.activatedRoute.snapshot.queryParamMap.get("statuses");

        return source ? [source as Status] : null;
    }
}