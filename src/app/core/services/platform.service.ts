import { inject, Injectable, PLATFORM_ID } from "@angular/core";
import { isPlatformBrowser, isPlatformServer } from "@angular/common";

@Injectable({ providedIn: "root" })
export class PlatformService {
    private readonly platformId = inject(PLATFORM_ID);
    private readonly browser = isPlatformBrowser(this.platformId);
    private readonly server = isPlatformServer(this.platformId);

    public isBrowser(): boolean {
        return this.browser;
    }

    public isServer(): boolean {
        return this.server;
    }
}
