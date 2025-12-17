import { ChangeDetectionStrategy, Component, computed, inject, input } from "@angular/core";
import { RouterLink } from "@angular/router";
import { LoadingIndicator } from "../../../core/layouts/components/loading-indicator/loading-indicator.component";
import { SafeDatePipe } from "../../../shared/pipes/safe-date.pipe";
import { TextOrPipe } from "../../../shared/pipes/text-or.pipe";
import { LoadingService } from "../../../core/services/loading.service";
import { ContactService } from "../data/contact.service";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { catchError, of, shareReplay, switchMap } from "rxjs";

@Component({
    standalone: true,
    templateUrl: "contact-detail.component.html",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        RouterLink,
        LoadingIndicator,
        SafeDatePipe,
        TextOrPipe,
    ],
})
export class ContactDetailComponent {
    private readonly loadingService = inject(LoadingService);
    protected readonly isLoading = this.loadingService.isLoading;

    public readonly idStr = input.required<string>();
    public readonly id = computed(() => {
        const val = this.idStr();
        const num = Number.parseInt(val, 10);

        if (!Number.isSafeInteger(num)) {
            return null;
        }

        return num;
    });

    private readonly contactService = inject(ContactService);

    private readonly contactResource$ = toObservable(this.id).pipe(
        switchMap(currentId => {
            if (currentId == null) {
                return of(null);
            }

            return this.contactService.findById(currentId).pipe(
                catchError(() => of(null)),
            )
        }),
        shareReplay(1),
    );

    protected readonly contact = toSignal(this.contactResource$, { initialValue: null });
}
