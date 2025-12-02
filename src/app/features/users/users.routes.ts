import { Routes } from "@angular/router";

export const USER_ROUTES: Routes = [
    {
        path: "",
        loadComponent: () => import("./user-list/user-list.component").then(m => m.UserListComponent),
    },
    {
        path: "create",
        loadComponent: () => import("./user-creation/user-creation.component").then(m => m.UserCreationComponent),
    },
    {
        path: ":idStr",
        children: [
            {
                path: "",
                loadComponent: () => import("./user-detail/user-detail.component").then(m => m.UserDetailComponent),
            },
            {
                path: "update",
                loadComponent: () => import("./user-update/user-update.component").then(m => m.UserUpdateComponent),
            },
            {
                path: "change-password",
                loadComponent: () => import("./user-change-password/user-change-password.component").then(m => m.UserChangePasswordComponent),
            },
        ],
    },
];
