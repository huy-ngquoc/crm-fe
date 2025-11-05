import { Routes } from "@angular/router";

const dashboardPath = "dashboard";
const userPath = "user";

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
        path: userPath,
        loadComponent: () =>
            import("./features/users/components/user.component")
                .then(m => m.UserComponent),
    },
    {
        path: "**",
        redirectTo: dashboardPath,
    },
];
