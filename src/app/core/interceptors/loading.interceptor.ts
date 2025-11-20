import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { finalize, Observable } from "rxjs";
import { SKIP_LOADING } from "../tokens/skip-loading.token";
import { LoadingService } from "../services/loading.service";

@Injectable()
export class LoadingInterceptor implements HttpInterceptor {
    private readonly loadingService = inject(LoadingService);

    public intercept(
        req: HttpRequest<never>,
        next: HttpHandler,
    ): Observable<HttpEvent<unknown>> {
        if (req.context.get(SKIP_LOADING)) {
            return next.handle(req);
        }

        this.loadingService.loadingOn();

        return next.handle(req).pipe(
            finalize(() => {
                this.loadingService.loadingOff();
            }),
        );
    }

}
