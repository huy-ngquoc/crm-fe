import { Injectable, inject } from "@angular/core";
import { CanActivate, CanActivateChild, ActivatedRouteSnapshot, RouterStateSnapshot, MaybeAsync, GuardResult, Router } from "@angular/router";
import { AuthService } from "../services/auth.service";
import { PlatformService } from "../services/platform.service";
import { assertIsPermissionArray, isPermission, isPermissionArray } from "../enums/permission.enum";

@Injectable({ providedIn: "root" })
export class PermissionsGuard implements CanActivate, CanActivateChild {
    private readonly platformService = inject(PlatformService);
    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);

    public canActivate(route: ActivatedRouteSnapshot, _state: RouterStateSnapshot)
        : MaybeAsync<GuardResult> {
        return this.check(route);
    }

    public canActivateChild(route: ActivatedRouteSnapshot, _state: RouterStateSnapshot)
        : MaybeAsync<GuardResult> {
        return this.check(route);
    }

    private check(route: ActivatedRouteSnapshot): MaybeAsync<GuardResult> {
        if (!this.platformService.isBrowser()) {
            return true;
        }

        const routeDataPermissions = route.data["permissions"];
        if (routeDataPermissions == null) {
            return true;
        }

        if (isPermissionArray(routeDataPermissions)) {
            if (this.authService.hasAnyPermissions(routeDataPermissions)) {
                return true;
            }

            return this.router.createUrlTree([""]);
        }

        if (isPermission(routeDataPermissions)) {
            if (this.authService.hasPermission(routeDataPermissions)) {
                return true;
            }

            return this.router.createUrlTree([""]);
        }

        return this.router.createUrlTree([""]);
    }
}
