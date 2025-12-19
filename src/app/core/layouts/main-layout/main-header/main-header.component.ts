import { AfterViewInit, ChangeDetectionStrategy, Component, inject, Renderer2 } from "@angular/core";
import { PlatformService } from "../../../services/platform.service";
import { AuthService } from "../../../services/auth.service";
import { TextOrPipe } from "../../../../shared/pipes/text-or.pipe";
import { Router } from "@angular/router";

@Component({
    standalone: true,
    templateUrl: "main-header.component.html",
    selector: "app-main-header",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [TextOrPipe],
})
export class MainHeaderComponent implements AfterViewInit {
    private readonly router = inject(Router);

    protected readonly platformService = inject(PlatformService);
    private readonly renderer = inject(Renderer2);

    private readonly authService = inject(AuthService);
    protected readonly fullName = this.authService.getFullName();

    public ngAfterViewInit(): void {
        if (!this.platformService.isBrowser()) {
            return;
        }

        // Persist sidebar toggle between refreshes
        if (localStorage.getItem("sb|sidebar-toggle") === "true") {
            document.body.classList.toggle("sb-sidenav-toggled");
        }
    }

    protected onToggleSidebar(event: Event): void {
        event.preventDefault();

        const has = document.body.classList.contains("sb-sidenav-toggled");
        if (has) {
            this.renderer.removeClass(document.body, "sb-sidenav-toggled");
        } else {
            this.renderer.addClass(document.body, "sb-sidenav-toggled");
        }
        localStorage.setItem("sb|sidebar-toggle", String(!has));
    }

    protected onLogout(event: Event): void {
        event.preventDefault();

        this.authService.logout();
        this.router.navigate(["/login"]);
    }
}

