import { inject, Injectable } from "@angular/core";
import { HttpClient, HttpContext, HttpStatusCode } from "@angular/common/http";
import { catchError, shareReplay, tap } from "rxjs/operators";
import { environment } from "../../../environments/environment";
import { Observable, throwError } from "rxjs";
import { SKIP_AUTH } from "../tokens/skip-auth.token";
import { PlatformService } from "./platform.service";
import { Permission } from "../enums/permission.enum";
import { jwtDecode } from "jwt-decode";

export interface LoginRequestDto {
    username: string;
    password: string;
}

export interface RefreshTokenRequestDto {
    refreshToken: string;
}

export interface AuthTokenResponseDto {
    accessToken: string;
    refreshToken: string;
    username: string;
    fullName: string;
}

type JwtPayload = {
    sub?: string;
    exp?: number;
    permissions?: Permission[] | Permission;
    [k: string]: unknown;
};

@Injectable({ providedIn: "root" })
export class AuthService {
    private static readonly ACCESS_KEY = "accessToken";
    private static readonly REFRESH_KEY = "refreshToken";
    private static readonly USERNAME_KEY = "username";
    private static readonly FULLNAME_KEY = "fullName";

    private readonly httpClient = inject(HttpClient);
    private readonly platformService = inject(PlatformService);

    public login(requestDto: LoginRequestDto): Observable<AuthTokenResponseDto> {
        return this.httpClient
            .post<AuthTokenResponseDto>(
                `${environment.authBaseUrl}/login`,
                requestDto,
                {
                    context: new HttpContext().set(SKIP_AUTH, true),
                }).pipe(
                    tap((responseDto: AuthTokenResponseDto) => {
                        localStorage.setItem(AuthService.ACCESS_KEY, responseDto.accessToken);
                        localStorage.setItem(AuthService.REFRESH_KEY, responseDto.refreshToken);
                        localStorage.setItem(AuthService.USERNAME_KEY, responseDto.username);
                        localStorage.setItem(AuthService.FULLNAME_KEY, responseDto.fullName);
                    }),
                    shareReplay(1),
                );
    }

    public logout(): void {
        this.clearTokens();
    }

    public refresh(): Observable<AuthTokenResponseDto> {
        const refreshToken = this.getRefreshToken();
        if (refreshToken == null) {
            return throwError(() => new Error("NO_REFRESH_TOKEN"));
        }

        const requestDto: RefreshTokenRequestDto = {
            refreshToken,
        };

        return this.httpClient
            .post<AuthTokenResponseDto>(
                `${environment.authBaseUrl}/refresh`,
                requestDto,
                {
                    context: new HttpContext().set(SKIP_AUTH, true),
                })
            .pipe(
                tap((responseDto: AuthTokenResponseDto) => {
                    localStorage.setItem(AuthService.ACCESS_KEY, responseDto.accessToken);
                    localStorage.setItem(AuthService.REFRESH_KEY, responseDto.refreshToken);
                    localStorage.setItem(AuthService.USERNAME_KEY, responseDto.username);
                    localStorage.setItem(AuthService.FULLNAME_KEY, responseDto.fullName);
                }),
                shareReplay(
                    {
                        bufferSize: 1,
                        refCount: true,
                    },
                ),
                catchError(err => {
                    if (err.status !== HttpStatusCode.Unauthorized) {
                        this.clearTokens();
                    }

                    return throwError(() => err);
                }),
            );
    }

    public isExpired(skewSeconds = 0) {
        const payload = this.getPayload();
        if (payload?.exp == null) {
            return true;
        }

        return Date.now() >= ((payload.exp - skewSeconds) * 1000);
    }

    public isLoggedIn(): boolean {
        return this.getAccessToken() != null;
    }

    private getPayload<T = JwtPayload>(): T | null {
        const accessToken = this.getAccessToken();
        if (accessToken == null) {
            return null;
        }

        try {
            return jwtDecode<T>(accessToken);
        } catch {
            return null;
        }
    }

    public hasPermission(requiredPermission: Permission): boolean {
        const payload = this.getPayload();
        if (payload == null) {
            return false;
        }

        const userPermissions = payload.permissions;
        if (Array.isArray(userPermissions)) {
            return userPermissions.includes(requiredPermission);
        }

        return userPermissions === requiredPermission;
    }

    public hasAnyPermissions(requiredPermissions: Permission[]): boolean {
        const payload = this.getPayload();
        if (payload == null) {
            return false;
        }

        const userPermissions = payload.permissions;
        if (Array.isArray(userPermissions)) {
            return requiredPermissions.some(reqPerm => userPermissions.includes(reqPerm));
        }

        if (userPermissions != null) {
            return requiredPermissions.includes(userPermissions);
        }

        return false;
    }

    public getAccessToken(): string | null {
        if (this.platformService.isBrowser()) {
            return localStorage.getItem(AuthService.ACCESS_KEY);
        }

        return null;
    }

    public getRefreshToken(): string | null {
        if (this.platformService.isBrowser()) {
            return localStorage.getItem(AuthService.REFRESH_KEY);
        }

        return null;
    }

    public getUsername(): string | null {
        if (this.platformService.isBrowser()) {
            return localStorage.getItem(AuthService.USERNAME_KEY);
        }

        return null;
    }


    public getFullName(): string | null {
        if (this.platformService.isBrowser()) {
            return localStorage.getItem(AuthService.FULLNAME_KEY);
        }

        return null;
    }

    private clearTokens(): void {
        if (this.platformService.isBrowser()) {
            localStorage.removeItem(AuthService.ACCESS_KEY);
            localStorage.removeItem(AuthService.REFRESH_KEY);
            localStorage.removeItem(AuthService.USERNAME_KEY);
            localStorage.removeItem(AuthService.FULLNAME_KEY);
        }
    }
}
