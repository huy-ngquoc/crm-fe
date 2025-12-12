import { Routes } from "@angular/router";

export const SALE_ORDERS_ROUTES: Routes = [
    {
        path: "",
        loadComponent: () => import("./sale-order-list/sale-order-list.component").then(m => m.SaleOrderListComponent),
    },
    {
        path: ":idStr",
        children: [
            {
                path: "",
                loadComponent: () => import("./sale-order-detail/sale-order-detail.component").then(m => m.SaleOrderDetailComponent),
            }
        ]
    }
];
