import { Directive, NgZone, inject, input, output } from "@angular/core";
import { MatSelect } from "@angular/material/select";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { PlatformService } from "../services/platform.service";

@Directive({
    selector: "[appScrollNearEnd]",
    standalone: true,
})
export class ScrollNearEndDirective {
    public readonly threshold = input(100);
    public readonly nearEnd = output();

    private readonly matSelect = inject(MatSelect);
    private readonly ngZone = inject(NgZone);
    private readonly platformService = inject(PlatformService);

    private panelElement: HTMLElement | null = null;
    private observer: MutationObserver | null = null;

    public constructor() {
        if (!this.platformService.isBrowser()) {
            return;
        }

        this.matSelect.openedChange
            .pipe(takeUntilDestroyed())
            .subscribe(isOpen => {
                if (isOpen) {
                    this.attachListener();
                } else {
                    this.detachListener();
                }
            });
    }

    private attachListener() {
        setTimeout(() => {
            const element = this.matSelect.panel.nativeElement;
            if (!(element instanceof HTMLElement)) {
                return;
            }

            this.panelElement = element;

            this.ngZone.runOutsideAngular(() => {
                if (this.panelElement == null) {
                    return;
                }

                this.panelElement.addEventListener("scroll", this.onScroll);

                this.observer = new MutationObserver(() => {
                    this.checkAndEmit();
                });

                this.observer.observe(this.panelElement, { childList: true, subtree: true });
            });

            this.checkAndEmit();
        });
    }

    private detachListener() {
        if (this.panelElement != null) {
            this.panelElement.removeEventListener("scroll", this.onScroll);
        }

        if (this.observer != null) {
            this.observer.disconnect();
            this.observer = null;
        }

        this.panelElement = null;
    }

    private readonly onScroll = () => {
        this.checkAndEmit();
    };

    private checkAndEmit() {
        if (this.panelElement == null) {
            return;
        }

        const { scrollTop, scrollHeight, clientHeight } = this.panelElement;
        const currentThreshold = this.threshold();

        if (
            (scrollHeight <= clientHeight) ||
            (scrollHeight - scrollTop - clientHeight <= currentThreshold)
        ) {
            this.ngZone.run(() => {
                this.nearEnd.emit();
            });
        }
    }
}
