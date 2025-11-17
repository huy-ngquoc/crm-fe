import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, ViewChild } from "@angular/core";
import { MatTableModule } from "@angular/material/table";
import { MatSort, MatSortModule } from "@angular/material/sort";
import { TextOrPipe } from "../../../shared/pipes/text-or.pipe";
import { UserService } from "../data/user.service";
import { UserBasicInfo } from "../data/user.model";
import { MatPaginator, MatPaginatorModule, PageEvent } from "@angular/material/paginator";
import { catchError, debounceTime, distinctUntilChanged, map, merge, of, startWith, switchMap, tap } from "rxjs";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";
import { MatInputModule } from "@angular/material/input";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { toSortModel } from "../../../shared/models/sort.model";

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
        MatProgressSpinnerModule,
        TextOrPipe,
        MatTooltipModule,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserListComponent implements AfterViewInit {
    private readonly userService = inject(UserService);
    private readonly cdr = inject(ChangeDetectorRef);

    protected readonly displayedColumns: readonly string[] = [
        "id", "fullName", "username", "email", "salutation", "role", "jobTitle", "managedBy", "createdAt", "updatedAt", "actions"];
    protected dataSource: UserBasicInfo[] = [];

    protected totalElements = 0;
    protected pageSize = 10;
    protected pageIndex = 0;
    protected pageSizeOptions: readonly number[] = [5, 10, 25, 100];

    protected isLoadingResults = true;
    protected isRateLimitReached = false;
    protected readonly searchControl = new FormControl("");

    @ViewChild(MatPaginator) protected paginator!: MatPaginator;
    @ViewChild(MatSort) protected sort!: MatSort;

    public ngAfterViewInit(): void {
        this.sort.sortChange.subscribe(() => (this.paginator.pageIndex = 0));

        const searchChanges$ = this.searchControl.valueChanges.pipe(
            debounceTime(500),
            distinctUntilChanged(),
            tap(() => {
                this.paginator.pageIndex = 0;
                this.pageIndex = 0;
            }),
        );

        merge(
            this.sort.sortChange,
            this.paginator.page,
            searchChanges$,
        ).pipe(
            startWith({}),
            switchMap(() => {
                this.isLoadingResults = true;

                const searchQuery = this.searchControl.value;
                const sortModel = toSortModel(this.sort.active, this.sort.direction);

                // TODO: params
                return this.userService.findAll(
                    this.pageIndex,
                    this.pageSize,
                    searchQuery,
                    null,
                    null,
                    null,
                    null,
                    null,
                    sortModel,
                ).pipe(
                    catchError(() => of(null)),
                );
            }),
            map(data => {
                this.isLoadingResults = false;
                this.isRateLimitReached = (data == null);
                if (data == null) {
                    return [];
                }

                this.totalElements = data.page.totalElements;
                return data._embedded.users;
            }),
        ).subscribe(data => {
            this.dataSource = data;
            this.cdr.markForCheck();
        });
    }

    protected onPageChange(event: PageEvent): void {
        this.pageIndex = event.pageIndex;
        this.pageSize = event.pageSize;
    }
}
