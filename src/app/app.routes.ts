import { Routes } from "@angular/router";
import { MainLayoutComponent } from "./core/layouts/main-layout/main-layout.component";
import { AuthLayoutComponent } from "./core/layouts/auth-layout/auth-layout.component";
import { AuthGuard } from "./core/guards/auth.guard";

export const routes: Routes = [
    {
        path: "",
        component: MainLayoutComponent,
        canActivateChild: [AuthGuard],
        children: [
            { path: "", pathMatch: "full", redirectTo: "dashboard" },
            { path: "dashboard", loadComponent: () => import("./features/dashboard/dashboard.component").then(m => m.DashboardComponent) },
            { path: "users", loadComponent: () => import("./features/users/user-list/user-list.page").then(m => m.UserListComponent) },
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
