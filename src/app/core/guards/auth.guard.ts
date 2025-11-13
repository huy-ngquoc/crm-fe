import { inject, Injectable } from "@angular/core";
import {
    ActivatedRouteSnapshot,
    CanActivate,
    CanActivateChild,
    GuardResult,
    MaybeAsync,
    Router,
    RouterStateSnapshot,
} from "@angular/router";
import { AuthService } from "../services/auth.service";
import { catchError, map, of } from "rxjs";
import { PlatformService } from "../services/platform.service";

@Injectable({ providedIn: "root" })
export class AuthGuard implements CanActivate, CanActivateChild {
    private readonly platformService = inject(PlatformService);
    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);

    public canActivate(_route: ActivatedRouteSnapshot, state: RouterStateSnapshot)
        : MaybeAsync<GuardResult> {
        return this.check(state.url);
    }

    public canActivateChild(_route: ActivatedRouteSnapshot, state: RouterStateSnapshot)
        : MaybeAsync<GuardResult> {
        return this.check(state.url);
    }

    private check(url: string): MaybeAsync<GuardResult> {
        if (!this.platformService.isBrowser()) {
            return true;
        }

        if (!this.authService.isExpired()) {
            return true;
        }

        return this.authService.refresh().pipe(
            map(() => true),
            catchError(() => of(this.router.createUrlTree(["/login"], { queryParams: { redirectUrl: url } })),
            ),
        );
    }
}
