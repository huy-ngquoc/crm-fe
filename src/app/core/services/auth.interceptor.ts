// src/app/auth/auth.interceptor.ts
import { inject, Injectable } from "@angular/core";
import {
    HttpEvent,
    HttpHandler,
    HttpInterceptor,
    HttpRequest,
    HttpStatusCode,
} from "@angular/common/http";
import { Observable, throwError } from "rxjs";
import { catchError, switchMap } from "rxjs/operators";
import { AuthService, AuthTokenResponseDto } from "./auth.service";
import { environment } from "../../../environments/environment";
import { SKIP_AUTH } from "./auth.tokens";

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
    private readonly authService = inject(AuthService);

    public intercept(httpRequest: HttpRequest<never>, next: HttpHandler): Observable<HttpEvent<unknown>> {
        if (httpRequest.context.get(SKIP_AUTH)) {
            return next.handle(httpRequest);
        }

        let req = httpRequest;
        const accessToken = this.authService.getAccessToken();
        if ((accessToken != null) &&
            (!httpRequest.url.startsWith(environment.authBaseUrl)) &&
            httpRequest.url.startsWith(environment.apiBaseUrl)) {
            req = this.attachAccessToken(req, accessToken);
        }

        return next.handle(req).pipe(
            catchError(err => {
                if (err.status !== HttpStatusCode.Unauthorized) {
                    return throwError(() => err);
                }

                this.authService.refresh().pipe(
                    switchMap((responseDto: AuthTokenResponseDto) => {
                        const retryReq = this.attachAccessToken(req, responseDto.accessToken);
                        return next.handle(retryReq);
                    }),
                );
                return throwError(() => err);
            }));
    }

    private attachAccessToken(
        httpRequest: HttpRequest<never>,
        accessToken: string)
        : HttpRequest<never> {
        return httpRequest.clone({
            setHeaders:
            {
                Authorization: `Bearer ${accessToken}`,
            },
        });
    }
}

