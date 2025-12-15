import { Routes } from "@angular/router";

export const SALE_ORDERS_ROUTES: Routes = [
    {
        path: "",
        loadComponent: () => import("./sale-order-list/sale-order-list.component").then(m => m.SaleOrderListComponent),
    },
    {
        path: "create",
        loadComponent: () => import("./sale-order-creation/sale-order-creation.component").then(m => m.SaleOrderCreationComponent),
    },
    {
        path: ":idStr",
        children: [
            {
                path: "",
                loadComponent: () => import("./sale-order-detail/sale-order-detail.component").then(m => m.SaleOrderDetailComponent),
            },
            {
                path: "update",
                loadComponent: () => import("./sale-order-update/sale-order-update.component").then(m => m.SaleOrderUpdateComponent),
            }
        ]
    }
];
