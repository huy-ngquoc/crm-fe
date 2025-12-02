import { Routes } from "@angular/router";

export const ROLE_ROUTES: Routes = [
    {
        path: "",
        loadComponent: () => import("./role-list/role-list.component").then(m => m.RoleListComponent),
    },
    {
        path: "create",
        loadComponent: () => import("./role-creation/role-creation.component").then(m => m.RoleCreationComponent),
    },
    {
        path: ":idStr",
        children: [
            {
                path: "",
                loadComponent: () => import("./role-detail/role-detail.component").then(m => m.RoleDetailComponent),
            },
            {
                path: "update",
                loadComponent: () => import("./role-update/role-update.component").then(m => m.RoleUpdateComponent),
            },
            {
                path: "delete",
                loadComponent: () => import("./role-deletion/role-deletion.component").then(m => m.RoleDeletionComponent),
            },
        ],
    },
];
