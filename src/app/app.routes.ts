import { Routes } from "@angular/router";
import { MainLayoutComponent } from "./core/layouts/main-layout/main-layout.component";
import { AuthLayoutComponent } from "./core/layouts/auth-layout/auth-layout.component";
import { AuthGuard } from "./core/services/auth.guard";

export const routes: Routes = [
    {
        path: "",
        component: MainLayoutComponent,
        canActivateChild: [AuthGuard],
        children: [
            { path: "", pathMatch: "full", redirectTo: "dashboard" },
            { path: "dashboard", loadComponent: () => import("./features/dashboard/dashboard.page").then(m => m.DashboardComponent) },
            { path: "users", loadComponent: () => import("./features/users/pages/user.page").then(m => m.UserComponent) },
        ],
    },
    {
        path: "",
        component: AuthLayoutComponent,
        children: [
            { path: "", pathMatch: "full", redirectTo: "login" },
            { path: "login", loadComponent: () => import("./features/login/pages/login.page").then(m => m.LoginPage) },
        ],
    },
    {
        path: "**",
        redirectTo: "",
    },
];
