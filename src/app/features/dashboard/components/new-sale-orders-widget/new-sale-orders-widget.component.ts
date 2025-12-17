import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from "@angular/core";
import { MatTableModule } from "@angular/material/table";
import { ContactService } from "../../../contacts/data/contact.service";
import { MatPaginator } from "@angular/material/paginator";
import { catchError, finalize, map, of, shareReplay, startWith, Subject, switchMap, tap } from "rxjs";
import { defaultPageSize } from "../../../../shared/models/pagination.model";
import { SortModel } from "../../../../shared/models/sort.model";
import { toSignal } from "@angular/core/rxjs-interop";
import { MatCardModule } from "@angular/material/card";
import { MatSelect, MatOption, MatSelectChange } from "@angular/material/select";
import { SafeDatePipe } from "../../../../shared/pipes/safe-date.pipe";
import { TextOrPipe } from "../../../../shared/pipes/text-or.pipe";
import { MatIconModule } from "@angular/material/icon";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { SaleOrderService } from "../../../sale-orders/data/sale-order.service";

@Component({
    selector: "app-new-sale-orders-widget",
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: "new-sale-orders-widget.component.html",
    imports: [
        CommonModule,
        MatTableModule,
        MatCardModule,
        MatSelect,
        MatOption,
        SafeDatePipe,
        TextOrPipe,
        MatIconModule,
        MatProgressSpinnerModule,
        MatProgressBarModule,
        MatDividerModule,
        MatFormFieldModule,
        MatSelectModule
    ],
})
export class NewSaleOrdersWidgetComponent {
    private readonly saleOrderService = inject(SaleOrderService)

    private readonly _isLoading = signal<boolean>(false)
    protected readonly isLoading = this._isLoading.asReadonly();

    private readonly pageSizeChangeEvent$ = new Subject<number>();
    protected readonly paginator = viewChild(MatPaginator);

    protected readonly displayedColumns: readonly string[] = [
        "id", "subject", "status", "createdAt"];

    private readonly contactsResource$ = this.pageSizeChangeEvent$.pipe(
        map(pageSize => ({ pageSize }))
    ).pipe(
        startWith({ pageSize: 3 }),
        tap(() => this._isLoading.set(true)),
        switchMap(event => {
            const sortModel: SortModel = {
                name: "createdAt",
                asc: false,
            }

            return this.saleOrderService.findAll({
                pageIndex: 0,
                pageSize: event.pageSize,
                sortModel,
            }).pipe(
                catchError(() => of(null)),
                finalize(() => this._isLoading.set(false)),
            );
        }),
        shareReplay(1),
    );

    protected readonly apiResult = toSignal(this.contactsResource$, { initialValue: null });
    protected readonly dataSource = computed(() => this.apiResult()?._embedded?.saleOrders ?? []);
    protected readonly totalElements = computed(() => this.apiResult()?.page.totalElements ?? 0);
    protected readonly pageIndex = computed(() => this.apiResult()?.page.number ?? 0);
    protected readonly pageSize = computed(() => this.apiResult()?.page.size ?? defaultPageSize);

    protected onSelectSizeChange(event: MatSelectChange<number>) {
        const newSize = event.value
        if (!Number.isSafeInteger(newSize)) {
            throw new Error("Size value is not an integer");
        }

        this.pageSizeChangeEvent$.next(event.value);
    }
}
