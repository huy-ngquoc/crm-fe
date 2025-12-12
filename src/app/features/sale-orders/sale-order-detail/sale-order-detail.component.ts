import { ChangeDetectionStrategy, Component, computed, inject, input } from "@angular/core";
import { SaleOrderService } from "../data/sale-order.service";
import { LoadingService } from "../../../core/services/loading.service";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { switchMap, of, catchError, shareReplay } from "rxjs";
import { RouterLink } from "@angular/router";
import { LoadingIndicator } from "../../../core/layouts/components/loading-indicator/loading-indicator.component";
import { SafeDatePipe } from "../../../shared/pipes/safe-date.pipe";
import { TextOrPipe } from "../../../shared/pipes/text-or.pipe";

@Component({
    standalone: true,
    templateUrl: "sale-order-detail.component.html",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        TextOrPipe,
        RouterLink,
        SafeDatePipe,
        LoadingIndicator,
    ],
})
export class SaleOrderDetailComponent {
    private readonly loadingService = inject(LoadingService);
    protected readonly isLoading = this.loadingService.isLoading;

    public readonly idStr = input.required<string>();
    public readonly id = computed(() => {
        const val = this.idStr();
        const num = Number.parseInt(val, 10);

        if (!Number.isSafeInteger(num)) {
            return null;
        }

        return num;
    });

    private readonly saleOrderService = inject(SaleOrderService);

    private readonly saleOrderResource$ = toObservable(this.id).pipe(
        switchMap(currentId => {
            if (currentId == null) {
                return of(null);
            }

            return this.saleOrderService.findById(currentId).pipe(
                catchError(() => of(null)),
            )
        }),
        shareReplay(1),
    );

    protected readonly saleOrder = toSignal(this.saleOrderResource$, { initialValue: null });
}
