import { Component, AfterViewInit, ElementRef, ViewChild, OnDestroy } from "@angular/core";
import { ChartConfiguration } from "chart.js";
import { DataTable } from "simple-datatables";
import { CommonModule } from "@angular/common";
import { provideCharts, withDefaultRegisterables, BaseChartDirective } from "ng2-charts";
import { PlatformService } from "../../core/services/platform.util";

@Component({
    standalone: true,
    selector: "app-dashboard",
    templateUrl: "./dashboard.component.html",
    imports: [CommonModule, BaseChartDirective],
    providers: [provideCharts(withDefaultRegisterables())],
})
export class DashboardComponent implements AfterViewInit, OnDestroy {
    private dataTable: DataTable | null = null;

    @ViewChild("datatablesSimple")
    protected tableRef: ElementRef<HTMLTableElement> | null = null;

    public constructor(protected readonly platformService: PlatformService) { }

    protected readonly lineChartData: ChartConfiguration<"line">["data"] = {
        labels: ["Mar 1", "Mar 2", "Mar 3", "Mar 4", "Mar 5", "Mar 6", "Mar 7", "Mar 8", "Mar 9", "Mar 10", "Mar 11", "Mar 12", "Mar 13"],
        datasets: [
            {
                label: "Sessions",
                data: [10000, 30162, 26263, 18394, 18287, 28682, 31274,
                    33259, 25849, 24159, 32651, 31984, 38451],
                fill: true,
                tension: 0.3,
                backgroundColor: "rgba(2,117,216,0.2)",
                borderColor: "rgba(2,117,216,1)",
                pointRadius: 5,
                pointBackgroundColor: "rgba(2,117,216,1)",
                pointBorderColor: "rgba(255,255,255,0.8)",
                pointHoverRadius: 5,
                pointHoverBackgroundColor: "rgba(2,117,216,1)",
                pointHitRadius: 50,
                pointBorderWidth: 2,
            },
        ],
    };

    protected readonly lineChartOptions: ChartConfiguration<"line">["options"] = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            x: {
                time: { unit: "day" },
                grid: { display: false },
                ticks: { maxTicksLimit: 7 },
            },
            y: {
                min: 0,
                ticks: { maxTicksLimit: 5 },
                grid: { color: "rgba(0, 0, 0, .125)" },
            },
        },
        plugins: {
            legend: { display: false },
        },
    };

    protected readonly barChartData: ChartConfiguration<"bar">["data"] = {
        labels: ["January", "February", "March", "April", "May", "June"],
        datasets: [
            {
                label: "Revenue",
                data: [4215, 5312, 6251, 7841, 9821, 14984],
                backgroundColor: "rgba(2,117,216,1)",
                borderColor: "rgba(2,117,216,1)",
            },
        ],
    };


    protected readonly barChartOptions: ChartConfiguration<"bar">["options"] = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            x: {
                time: { unit: "month" },
                grid: { display: false },
                ticks: { maxTicksLimit: 6 },
            },
            y: {
                min: 0,
                ticks: { maxTicksLimit: 5 },
                grid: { display: true },
            },
        },
        plugins: {
            legend: { display: false },
        },
    };

    public ngAfterViewInit(): void {
        queueMicrotask(() => {
            const table = this.tableRef?.nativeElement;
            if (table?.tHead != null) {
                this.dataTable = new DataTable(table);
            }
        });
    }

    public ngOnDestroy(): void {
        this.dataTable?.destroy();
    }
}
