import { Injectable, inject } from "@angular/core";
import { CanActivate, CanActivateChild, ActivatedRouteSnapshot, RouterStateSnapshot, MaybeAsync, GuardResult, Router } from "@angular/router";
import { AuthService } from "../services/auth.service";
import { PlatformService } from "../services/platform.service";
import { assertIsPermission } from "../enums/permission.enum";

@Injectable({ providedIn: "root" })
export class PermissionGuard implements CanActivate, CanActivateChild {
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

        const routeDataPermission = route.data["permission"];
        if (routeDataPermission == null) {
            return true;
        }

        assertIsPermission(routeDataPermission);

        if (this.authService.hasPermission(routeDataPermission)) {
            return true;
        }

        return this.router.createUrlTree([""]);
    }
}
