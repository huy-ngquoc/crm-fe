import { Routes } from "@angular/router";
import { MainLayoutComponent } from "./core/layouts/main-layout/main-layout.component";
import { AuthLayoutComponent } from "./core/layouts/auth-layout/auth-layout.component";
import { AuthGuard } from "./core/guards/auth.guard";
import { PermissionsGuard } from "./core/guards/permissions.guard";
import { Permission } from "./core/enums/permission.enum";

export const routes: Routes = [
    {
        path: "",
        component: MainLayoutComponent,
        canActivateChild: [AuthGuard],
        children: [
            { path: "", pathMatch: "full", redirectTo: "dashboard" },
            {
                path: "dashboard",
                loadComponent: () => import("./features/dashboard/dashboard.component").then(m => m.DashboardComponent)
            },
            {
                path: "roles",
                canActivate: [PermissionsGuard],
                canActivateChild: [PermissionsGuard],
                data: {
                    permissions: Permission.ROLES_MANAGEMENT,
                },
                loadChildren: () => import("./features/roles/roles.routes").then(m => m.ROLE_ROUTES),
            },
            {
                path: "users",
                canActivate: [PermissionsGuard],
                canActivateChild: [PermissionsGuard],
                data: {
                    permissions: Permission.USERS_MANAGEMENT,
                },
                loadChildren: () => import("./features/users/users.routes").then(m => m.USER_ROUTES),
            },
            {
                path: "contacts",
                canActivate: [PermissionsGuard],
                canActivateChild: [PermissionsGuard],
                data: {
                    permissions: [Permission.CONTACTS_MANAGEMENT, Permission.CONTACTS_EXECUTION],
                },
                loadChildren: () => import("./features/contacts/contacts.routes").then(m => m.CONTACT_ROUTES),
            },
            {
                path: "sale-orders",
                canActivate: [PermissionsGuard],
                canActivateChild: [PermissionsGuard],
                data: {
                    permissions: [Permission.SALES_MANAGEMENT, Permission.SALES_EXECUTION],
                },
                loadChildren: () => import("./features/sale-orders/sale-orders.routes").then(m => m.SALE_ORDERS_ROUTES),
            }
        ],
    },
    {
        path: "",
        component: AuthLayoutComponent,
        children: [
            { path: "", pathMatch: "full", redirectTo: "login" },
            { path: "login", loadComponent: () => import("./features/login/login.component").then(m => m.LoginComponent) },
        ],
    },
    {
        path: "**",
        redirectTo: "",
    },
];
