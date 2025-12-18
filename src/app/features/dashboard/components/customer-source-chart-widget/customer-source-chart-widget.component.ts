import { ChangeDetectionStrategy, Component, computed, inject, signal } from "@angular/core";
import { ContactService } from "../../../contacts/data/contact.service";
import { BehaviorSubject, catchError, finalize, of, startWith, switchMap, tap } from "rxjs";
import { toSignal } from "@angular/core/rxjs-interop";
import { ActiveElement, ChartConfiguration, ChartData, ChartEvent, ChartOptions } from "chart.js";
import { CommonModule } from "@angular/common";
import { MatCardModule } from "@angular/material/card";
import { MatIcon } from "@angular/material/icon";
import { MatProgressBar } from "@angular/material/progress-bar";
import { PlatformService } from "../../../../core/services/platform.service";
import { BaseChartDirective, provideCharts, withDefaultRegisterables } from "ng2-charts";
import { Router } from "@angular/router";

@Component({
    selector: "app-customer-source-chart-widget",
    standalone: true,
    templateUrl: "customer-source-chart-widget.component.html",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        BaseChartDirective,
        MatCardModule,
        MatIcon,
        MatProgressBar,
    ],
    providers: [provideCharts(withDefaultRegisterables())],
})
export class CustomerSourceChartWidgetComponent {
    private readonly router = inject(Router);

    private readonly contactService = inject(ContactService);
    protected readonly platformService = inject(PlatformService);

    private readonly _refreshTrigger$ = new BehaviorSubject<void>(undefined);

    private readonly _isLoading = signal<boolean>(true)
    protected readonly isLoading = this._isLoading.asReadonly();

    private readonly dataResource$ = this._refreshTrigger$.pipe(
        tap(() => this._isLoading.set(true)),
        switchMap(() =>
            this.contactService.countGroupedByLeadSource().pipe(
                catchError((err) => {
                    console.error(err);
                    return of(null);
                }),
                finalize(() => this._isLoading.set(false))
            )
        )
    );

    private readonly apiResult = toSignal(this.dataResource$, { initialValue: null });

    protected readonly chartData = computed(() => {
        const rawData = this.apiResult();

        if (rawData == null) {
            return null;
        }

        const labels = Object.keys(rawData);
        const values = Object.values(rawData);

        const data: ChartData<"bar", number[], string> = {
            labels: labels,
            datasets: [{
                label: "Amount",
                data: values,
                backgroundColor: "rgba(2,117,216,1)",
                borderColor: "rgba(2,117,216,1)",
                barPercentage: 0.6,
                categoryPercentage: 0.8,
            }]
        };

        return data;
    });

    protected readonly chartOptions: ChartOptions<"bar"> = {
        responsive: true,
        scales: {
            y: {
                ticks: {
                    stepSize: 1,
                    precision: 0,
                }
            }
        },
        plugins: {
            legend: { display: false },
        },
    };

    protected hasDataPoints(chartData: ChartConfiguration["data"]): boolean {
        if (!chartData || !chartData.datasets || chartData.datasets.length === 0) {
            return false;
        }

        return chartData.datasets.some(dataset => {
            return dataset.data.some(value => value !== null && value !== undefined && (typeof value === 'number' ? value > 0 : true));
        });
    }

    protected reloadData() {
        this._refreshTrigger$.next();
    }

    protected onChartClick({ event, active }: { event?: ChartEvent; active?: object[] }): void {
        if ((active == null) || (active.length <= 0)) {
            return;
        }

        const clickedElement = active[0] as ActiveElement;
        const index = clickedElement.index;

        const currentChartData = this.chartData();

        if (currentChartData == null || currentChartData.labels == null) {
            return;
        }

        const leadSourceLabel = currentChartData.labels[index];
        this.router.navigate(['/contacts'], {
            queryParams: {
                leadSources: leadSourceLabel
            }
        });
    }
}
