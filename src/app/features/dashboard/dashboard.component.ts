import { ChangeDetectionStrategy, Component, ViewChild, inject, signal, viewChild } from "@angular/core";
import { ChartConfiguration } from "chart.js";
import { CommonModule } from "@angular/common";
import { provideCharts, withDefaultRegisterables, BaseChartDirective } from "ng2-charts";
import { PlatformService } from "../../core/services/platform.service";
import { MatTableDataSource } from "@angular/material/table";
import { MatPaginator, PageEvent } from "@angular/material/paginator";
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { ContactService } from "../contacts/data/contact.service";
import { SaleOrderService } from "../sale-orders/data/sale-order.service";
import { catchError, finalize, map, of, shareReplay, startWith, Subject, switchMap } from "rxjs";
import { defaultPageSize } from "../../shared/models/pagination.model";
import { SortModel } from "../../shared/models/sort.model";
import { NewContactsWidgetComponent } from "./components/new-contacts-widget/new-contacts-widget.component";
import { NewSaleOrdersWidgetComponent } from "./components/new-sale-orders-widget/new-sale-orders-widget.component";
import { CustomerSourceChartWidgetComponent } from "./components/customer-source-chart-widget/customer-source-chart-widget.component";
import { SaleOrderSourceChartWidgetComponent } from "./components/sale-order-status-chart-widget/sale-order-status-chart-widget.component";
import { StatisticService } from "../statistic/data/statistic.service";
import { AuthService } from "../../core/services/auth.service";
import { Permission } from "../../core/enums/permission.enum";
import { toSignal } from "@angular/core/rxjs-interop";
import { TextOrPipe } from "../../shared/pipes/text-or.pipe";

@Component({
    standalone: true,
    templateUrl: "dashboard.component.html",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        MatTableModule,
        MatPaginatorModule,
        MatCardModule,
        NewContactsWidgetComponent,
        NewSaleOrdersWidgetComponent,
        CustomerSourceChartWidgetComponent,
        SaleOrderSourceChartWidgetComponent,
    ],
    providers: [provideCharts(withDefaultRegisterables())],
})
export class DashboardComponent {
    protected readonly platformService = inject(PlatformService);
    protected readonly authService = inject(AuthService);

    private readonly statisticSerivce = inject(StatisticService);

    protected readonly Permission = Permission;

    protected readonly hasContactPermission = this.authService.hasAnyPermissions([
        Permission.CONTACTS_MANAGEMENT,
        Permission.CONTACTS_EXECUTION
    ]);

    protected readonly hasSalePermission = this.authService.hasAnyPermissions([
        Permission.SALES_MANAGEMENT,
        Permission.SALES_EXECUTION
    ]);

    private readonly _isContactStatisticLoading = signal(false);
    protected readonly isContactStatisticLoading = this._isContactStatisticLoading.asReadonly();
    protected readonly contactStatistic = toSignal(this.getContactStatisticStream(), { initialValue: null });

    private readonly _isSaleOrderStatisticLoading = signal(false);
    protected readonly isSaleOrderStatisticLoading = this._isSaleOrderStatisticLoading.asReadonly();
    protected readonly saleOrderStatistic = toSignal(this.getSaleOrderStatisticStream(), { initialValue: null });

    private readonly _isGeneralStatisticLoading = signal(false);
    protected readonly isGeneralStatisticLoading = this._isGeneralStatisticLoading.asReadonly();
    protected readonly generalStatistic = toSignal(this.getGeneralStatistic(), { initialValue: null });

    private getContactStatisticStream() {
        if (this.hasContactPermission && !this.hasSalePermission) {
            this._isContactStatisticLoading.set(true);

            return this.statisticSerivce.getContactStatistic().pipe(
                catchError(() => of(null)),
                finalize(() => this._isContactStatisticLoading.set(false)),
            );
        }
        return of(null);
    }

    private getSaleOrderStatisticStream() {
        if ((!this.hasContactPermission) && this.hasSalePermission) {
            this._isSaleOrderStatisticLoading.set(true);

            return this.statisticSerivce.getSaleOrderStatistic().pipe(
                catchError(() => of(null)),
                finalize(() => this._isSaleOrderStatisticLoading.set(false)),
            );
        }
        return of(null);
    }

    private getGeneralStatistic() {
        if (this.hasContactPermission && this.hasSalePermission) {
            this._isGeneralStatisticLoading.set(true);

            return this.statisticSerivce.getGeneralStatistic().pipe(
                catchError(() => of(null)),
                finalize(() => this._isGeneralStatisticLoading.set(false)),
            );
        }
        return of(null);
    }
}
