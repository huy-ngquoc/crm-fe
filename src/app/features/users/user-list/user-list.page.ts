import { AfterViewInit, Component, inject, OnInit, ViewChild } from "@angular/core";
import { MatTableModule } from "@angular/material/table";
import { MatSort, MatSortModule } from "@angular/material/sort";
import { TextOrPipe } from "../../../shared/pipes/text-or.pipe";
import { UserService } from "../data/user.service";
import { UserBasicInfo, UserPagedResponse } from "../data/user.model";
import { MatPaginator, MatPaginatorModule, PageEvent } from "@angular/material/paginator";
import { debounceTime, distinctUntilChanged, finalize } from "rxjs";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";
import { MatInputModule } from "@angular/material/input";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";

@Component({
    standalone: true,
    templateUrl: "user-list.page.html",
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
    ],
})
export class UserListComponent implements OnInit, AfterViewInit {
    private readonly userService = inject(UserService);

    protected readonly displayedColumns: string[] = ["id", "fullName", "username", "email", "salutation", "role", "jobTitle", "managedBy", "actions"];
    protected dataSource: UserBasicInfo[] = [];

    protected totalElements = 0;
    protected pageSize = 10;
    protected pageIndex = 0;
    protected pageSizeOptions = [5, 10, 25, 100];

    protected isLoadingResults = true;
    protected readonly searchControl = new FormControl("");

    @ViewChild(MatPaginator) protected paginator!: MatPaginator;
    @ViewChild(MatSort) protected sort!: MatSort;

    public constructor() {
        this.loadData();
        this.setupSearchListener();
    }

    public ngAfterViewInit(): void {
    }

    public ngOnInit(): void {
    }

    protected onPageChange(event: PageEvent): void {
        this.pageIndex = event.pageIndex;
        this.pageSize = event.pageSize;
        this.loadData();
    }

    private loadData(): void {
        this.isLoadingResults = true;

        const searchQuery = this.searchControl.value;

        this.userService.findAll(
            this.pageIndex,
            this.pageSize,
            searchQuery,
            null,
            null,
            null,
            null,
            null,
        ).pipe(finalize(() => this.isLoadingResults = false),
        ).subscribe({
            next: (response: UserPagedResponse) => {
                this.dataSource = response._embedded?.users || [];
                this.totalElements = response.page.totalElements;
            },
            error: (err: unknown) => {
                console.error("Error loading data", err);
                this.dataSource = [];
            },
        });
    }

    private setupSearchListener(): void {
        this.searchControl.valueChanges.pipe(
            debounceTime(500),
            distinctUntilChanged(),
        ).subscribe(() => {
            this.pageIndex = 0;
            this.loadData();
        });
    }
}
