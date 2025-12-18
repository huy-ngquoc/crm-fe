import { ChangeDetectionStrategy, Component, computed, inject, viewChild } from "@angular/core";
import { defaultPageSize, defaultPageSizeOptions } from "../../../shared/models/pagination.model";
import { toSignal } from "@angular/core/rxjs-interop";
import { FormGroup, FormControl, ReactiveFormsModule } from "@angular/forms";
import { PageEvent, MatPaginator, MatPaginatorModule } from "@angular/material/paginator";
import { Sort, MatSort, MatSortModule } from "@angular/material/sort";
import { Subject, merge, debounceTime, distinctUntilChanged, map, startWith, switchMap, catchError, of, shareReplay } from "rxjs";
import { PlatformService } from "../../../core/services/platform.service";
import { toSortModel } from "../../../shared/models/sort.model";
import { ContactService } from "../data/contact.service";
import { LeadSource, leadSourceList } from "../data/contact.model";
import { CommonModule } from "@angular/common";
import { LoadingIndicator } from "../../../core/layouts/components/loading-indicator/loading-indicator.component";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatTableModule } from "@angular/material/table";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { MatSelectModule } from "@angular/material/select";
import { MatInputModule } from "@angular/material/input";
import { MatTooltipModule } from "@angular/material/tooltip";
import { MatButtonModule } from "@angular/material/button";
import { ScrollNearEndDirective } from "../../../core/directives/scroll-near-end.directive";
import { UserOptionsService } from "../../users/data/user-options.service";

@Component({
    standalone: true,
    templateUrl: "contact-list.component.html",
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
        { provide: UserOptionsService.IS_ASSIGNED_TO_CONTACT, useValue: true }
    ]
})
export class ContactListComponent {
    private readonly activatedRoute = inject(ActivatedRoute);

    private readonly contactService = inject(ContactService);

    protected readonly platformService = inject(PlatformService);
    protected readonly assigneeOptionsService = inject(UserOptionsService);

    protected readonly displayedColumns: readonly string[] = [
        "id", "name", "salutation", "leadSource", "assignedToFullName", "createdAt", "updatedAt", "actions"];
    protected readonly pageSizeOptions = defaultPageSizeOptions;

    protected readonly leadSourceList = leadSourceList;

    protected readonly filterForm = new FormGroup({
        q: new FormControl<string | null>(null),
        leadSources: new FormControl<LeadSource[] | null>(this.getInitialLeadSources()),
        assignedToIds: new FormControl<number[] | null>(null),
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

    private readonly contactsResource$ = merge(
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

            const { q, leadSources, assignedToIds, createdFrom, createdTo, updatedFrom, updatedTo } = this.filterForm.getRawValue();
            const sort = this.sort();
            const sortModel = toSortModel(sort?.active, sort?.direction);

            return this.contactService.findAll({
                pageIndex,
                pageSize,
                q,
                leadSources,
                assignedToIds,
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

    protected readonly apiResult = toSignal(this.contactsResource$, { initialValue: null });
    protected readonly dataSource = computed(() => this.apiResult()?._embedded?.contacts ?? []);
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

    private getInitialLeadSources(): LeadSource[] | null {
        const source = this.activatedRoute.snapshot.queryParamMap.get("leadSources");

        return source ? [source as LeadSource] : null;
    }
}
