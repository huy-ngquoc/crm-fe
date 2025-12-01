import { Routes } from "@angular/router";
import { MainLayoutComponent } from "./core/layouts/main-layout/main-layout.component";
import { AuthLayoutComponent } from "./core/layouts/auth-layout/auth-layout.component";
import { AuthGuard } from "./core/guards/auth.guard";
import { PermissionGuard } from "./core/guards/permission.guard";
import { Permission } from "./core/enums/permission.enum";

export const routes: Routes = [
    {
        path: "",
        component: MainLayoutComponent,
        canActivateChild: [AuthGuard],
        children: [
            { path: "", pathMatch: "full", redirectTo: "dashboard" },
            { path: "dashboard", loadComponent: () => import("./features/dashboard/dashboard.component").then(m => m.DashboardComponent) },
            {
                path: "users",
                canActivate: [PermissionGuard],
                canActivateChild: [PermissionGuard],
                data: {
                    permission: Permission.USERS_MANAGEMENT,
                },
                children: [
                    {
                        path: "",
                        loadComponent: () => import("./features/users/user-list/user-list.component").then(m => m.UserListComponent),
                    },
                    {
                        path: "create",
                        loadComponent: () => import("./features/users/user-creation/user-creation.component").then(m => m.UserCreationComponent),
                    },
                    {
                        path: ":idStr",
                        children: [
                            {
                                path: "",
                                loadComponent: () => import("./features/users/user-detail/user-detail.component").then(m => m.UserDetailComponent),
                            },
                            {
                                path: "update",
                                loadComponent: () => import("./features/users/user-update/user-update.component").then(m => m.UserUpdateComponent),
                            },
                            {
                                path: "change-password",
                                loadComponent: () => import("./features/users/user-change-password/user-change-password.component").then(m => m.UserChangePasswordComponent),
                            },
                        ],
                    },
                ],
            },
            {
                path: "roles",
                canActivate: [PermissionGuard],
                canActivateChild: [PermissionGuard],
                data: {
                    permission: Permission.ROLES_MANAGEMENT,
                },
                children: [
                    {
                        path: "",
                        loadComponent: () => import("./features/roles/role-list/role-list.component").then(m => m.RoleListComponent),
                    },
                    {
                        path: "create",
                        loadComponent: () => import("./features/roles/role-creation/role-creation.component").then(m => m.UserCreationComponent),
                    },
                    {
                        path: ":idStr",
                        children: [
                            {
                                path: "",
                                loadComponent: () => import("./features/roles/role-detail/role-detail.component").then(m => m.RoleDetailComponent),
                            },
                            {
                                path: "update",
                                loadComponent: () => import("./features/roles/role-update/role-update.component").then(m => m.RoleUpdateComponent),
                            },
                            {
                                path: "delete",
                                loadComponent: () => import("./features/roles/role-deletion/role-deletion.component").then(m => m.RoleDeletionComponent),
                            },
                        ],
                    },
                ],
            },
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
