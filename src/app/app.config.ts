import { ApplicationConfig, importProvidersFrom, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from "@angular/core";
import { provideRouter, withComponentInputBinding } from "@angular/router";
import { routes } from "./app.routes";
import { provideClientHydration, withEventReplay } from "@angular/platform-browser";
import { HTTP_INTERCEPTORS, provideHttpClient, withFetch, withInterceptorsFromDi } from "@angular/common/http";
import { AuthInterceptor } from "./core/interceptors/auth.interceptor";
import { LoadingInterceptor } from "./core/interceptors/loading.interceptor";
import { MAT_DATE_LOCALE, MAT_DATE_FORMATS } from "@angular/material/core";
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { enGB } from "date-fns/locale";

export const APP_DATE_FORMATS = {
    parse: {
        dateInput: "dd/MM/yyyy",
    },
    display: {
        dateInput: "dd/MM/yyyy",
        monthYearLabel: "MM/yyyy",
        dateA11yLabel: "dd/MM/yyyy",
        monthYearA11yLabel: "MM/yyyy",
    },
};

export const appConfig: ApplicationConfig = {
    providers: [
        provideBrowserGlobalErrorListeners(),
        provideZonelessChangeDetection(),
        provideRouter(routes, withComponentInputBinding()),
        provideClientHydration(withEventReplay()),
        provideHttpClient(withInterceptorsFromDi(), withFetch()),
        { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
        { provide: HTTP_INTERCEPTORS, useClass: LoadingInterceptor, multi: true },
        provideDateFnsAdapter(),
        { provide: MAT_DATE_LOCALE, useValue: enGB },
        { provide: MAT_DATE_FORMATS, useValue: APP_DATE_FORMATS },
    ],
};
