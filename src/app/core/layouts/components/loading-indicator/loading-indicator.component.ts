import { NgTemplateOutlet } from "@angular/common";
import { ChangeDetectionStrategy, Component, ContentChild, inject, Input, OnInit, TemplateRef } from "@angular/core";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { LoadingService } from "../../../services/loading.service";
import { RouteConfigLoadEnd, RouteConfigLoadStart, Router } from "@angular/router";

@Component({
    standalone: true,
    selector: "loading-indicator",
    templateUrl: "loading-indicator.component.html",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        MatProgressSpinnerModule,
        NgTemplateOutlet,
    ],
})
export class LoadingIndicator implements OnInit {
    private readonly loadingService = inject(LoadingService);
    private readonly router = inject(Router);

    public readonly isLoading = this.loadingService.isLoading;

    @Input()
    public detectRouteTransitions = false;

    @ContentChild("loading")
    public readonly customLoadingIndicator: TemplateRef<unknown> | null = null;

    public ngOnInit(): void {
        if (!this.detectRouteTransitions) {
            return;
        }

        this.router.events
            .pipe()
            .subscribe((
                event => {
                    if (event instanceof RouteConfigLoadStart) {
                        this.loadingService.loadingOn();
                    } else if (event instanceof RouteConfigLoadEnd) {
                        this.loadingService.loadingOff();
                    } else {
                        // Do nothing.
                    }
                }
            ));
    }
}
