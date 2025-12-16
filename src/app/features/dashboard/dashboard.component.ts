import { Component, AfterViewInit, ElementRef, ViewChild, OnDestroy, inject } from "@angular/core";
import { ChartConfiguration } from "chart.js";
import { DataTable } from "simple-datatables";
import { CommonModule } from "@angular/common";
import { provideCharts, withDefaultRegisterables, BaseChartDirective } from "ng2-charts";
import { PlatformService } from "../../core/services/platform.service";
import { MatTableDataSource } from "@angular/material/table";
import { MatPaginator } from "@angular/material/paginator";
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';

@Component({
    standalone: true,
    templateUrl: "dashboard.component.html",
    imports: [CommonModule, BaseChartDirective, MatTableModule, MatPaginatorModule, MatCardModule,],
    providers: [provideCharts(withDefaultRegisterables())],
})
export class DashboardComponent {
    protected readonly platformService = inject(PlatformService);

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

    ELEMENT_DATA = [
        { id: 1, task: 'Fix login bug', status: 'High', date: '2023-10-01' },
        { id: 2, task: 'Update logo', status: 'Low', date: '2023-10-02' },
        { id: 3, task: 'Server maintenance', status: 'Critical', date: '2023-10-03' },
        { id: 4, task: 'Review PR #40', status: 'Medium', date: '2023-10-04' },
        { id: 5, task: 'Team meeting', status: 'Low', date: '2023-10-05' },
        { id: 6, task: 'Deploy v2.0', status: 'Critical', date: '2023-10-06' },
        // ... thêm dữ liệu nếu cần
    ];
    displayedColumns: string[] = ['task', 'status', 'date'];
    dataSource1 = new MatTableDataSource(this.ELEMENT_DATA);
    dataSource2 = new MatTableDataSource(this.ELEMENT_DATA);
    @ViewChild("paginatorTasks1") private set matPaginator2(mp: MatPaginator) {
        this.dataSource1.paginator = mp;
    }

    @ViewChild("paginatorTasks2") private set matPaginator1(mp: MatPaginator) {
        this.dataSource2.paginator = mp;
    }

    public ngAfterViewInit(): void {
    }

}
