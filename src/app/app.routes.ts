import { Routes } from "@angular/router";
import { MainLayoutComponent } from "./core/layouts/main-layout/main-layout.component";

export const routes: Routes = [
    {
        path: "",
        component: MainLayoutComponent,
        children: [
            { path: "", pathMatch: "full", redirectTo: "dashboard" },
            { path: "dashboard", loadComponent: () => import("./features/dashboard/dashboard.component").then(m => m.DashboardComponent) },
            { path: "users", loadComponent: () => import("./features/users/components/user.component").then(m => m.UserComponent) },
        ],
    },
    {
        path: "**",
        redirectTo: "",
    },
];
