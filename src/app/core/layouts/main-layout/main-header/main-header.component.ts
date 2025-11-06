import { AfterViewInit, Component, inject, Renderer2 } from "@angular/core";
import { PlatformService } from "../../../../shared/services/platform.service";

@Component({
    standalone: true,
    selector: "app-main-header",
    imports: [],
    templateUrl: "./main-header.component.html",
})
export class MainHeaderComponent implements AfterViewInit {
    private readonly platformService = inject(PlatformService);
    private readonly renderer = inject(Renderer2);

    ngAfterViewInit(): void {
        if (!this.platformService.isBrowser()) {
            return;
        }

        // Persist sidebar toggle between refreshes
        if (localStorage.getItem("sb|sidebar-toggle") === "true") {
            document.body.classList.toggle("sb-sidenav-toggled");
        }
    }

    onToggleSidebar(event: Event): void {
        event.preventDefault();

        const has = document.body.classList.contains("sb-sidenav-toggled");
        if (has) {
            this.renderer.removeClass(document.body, "sb-sidenav-toggled");
        } else {
            this.renderer.addClass(document.body, "sb-sidenav-toggled");
        }
        localStorage.setItem("sb|sidebar-toggle", String(!has));
    }
}

