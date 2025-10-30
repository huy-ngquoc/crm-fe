import { inject, Injectable, PLATFORM_ID } from "@angular/core";
import { isPlatformBrowser, isPlatformServer } from "@angular/common";

@Injectable({ providedIn: "root" })
export class PlatformService {
    private readonly platformId = inject(PLATFORM_ID);

    public isBrowser(): boolean {
        return isPlatformBrowser(this.platformId);
    }

    public isServer(): boolean {
        return isPlatformServer(this.platformId);
    }
}
