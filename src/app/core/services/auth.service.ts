import { inject, Injectable } from "@angular/core";
import { HttpClient, HttpContext } from "@angular/common/http";
import { catchError, shareReplay, tap } from "rxjs/operators";
import { environment } from "../../../environments/environment";
import { Observable, throwError } from "rxjs";
import { SKIP_AUTH } from "../tokens/auth.tokens";
import { PlatformService } from "./platform.service";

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
}

type JwtPayload = {
    sub?: string;
    exp?: number; // seconds since epoch
    authorities?: string[] | string;
    [k: string]: unknown;
};

@Injectable({ providedIn: "root" })
export class AuthService {
    private static readonly ACCESS_KEY = "accessToken";
    private static readonly REFRESH_KEY = "refreshToken";

    private readonly httpClient = inject(HttpClient);
    private readonly platformService = inject(PlatformService);

    public login(requestDto: LoginRequestDto): Observable<AuthTokenResponseDto> {
        this.clearTokens();

        return this.httpClient
            .post<AuthTokenResponseDto>(`${environment.authBaseUrl}/login`, requestDto).pipe(
                tap((responseDto: AuthTokenResponseDto) => {
                    localStorage.setItem(AuthService.ACCESS_KEY, responseDto.accessToken);
                    localStorage.setItem(AuthService.REFRESH_KEY, responseDto.refreshToken);
                }),
                shareReplay(),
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
        this.clearTokens();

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
                }),
                shareReplay(
                    {
                        bufferSize: 1,
                        refCount: true,
                    },
                ),
                catchError(err => {
                    this.clearTokens();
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
            const [, payload] = accessToken.split(".");
            const json = atob(this.pad(payload.replaceAll("-", "+").replaceAll("_", "/")));
            return JSON.parse(json);
        } catch {
            return null;
        }
    }

    private pad(input: string) {
        // base64url padding
        return input + "=".repeat((4 - (input.length % 4)) % 4);
    }

    public hasAuthority(authority: string): boolean {
        const payload = this.getPayload();
        if (payload == null) {
            return false;
        }

        if (Array.isArray(payload.authorities)) {
            return payload.authorities.includes(authority);
        }

        return payload.authorities === authority;
    }

    public getUsername(): string | undefined {
        return this.getPayload()?.sub;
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

    private clearTokens(): void {
        if (this.platformService.isBrowser()) {
            localStorage.removeItem(AuthService.ACCESS_KEY);
            localStorage.removeItem(AuthService.REFRESH_KEY);
        }
    }
}
