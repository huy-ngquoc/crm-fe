import { Routes } from "@angular/router";

const dashboardPath = "dashboard";

export const routes: Routes = [
    {
        path: "",
        pathMatch: "full",
        redirectTo: dashboardPath,
    },
    {
        path: dashboardPath,
        loadComponent: () =>
            import("./features/dashboard/dashboard.component")
                .then(m => m.DashboardComponent),
    },
    {
        path: "**",
        redirectTo: dashboardPath,
    },
];
