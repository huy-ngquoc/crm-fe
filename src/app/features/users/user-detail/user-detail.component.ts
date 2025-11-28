import { ChangeDetectionStrategy, Component, computed, inject, input } from "@angular/core";
import { UserService } from "../data/user.service";
import { catchError, of, shareReplay, switchMap } from "rxjs";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { TextOrPipe } from "../../../shared/pipes/text-or.pipe";
import { RouterLink } from "@angular/router";
import { MatIcon } from "@angular/material/icon";
import { SafeDatePipe } from "../../../shared/pipes/safe-date.pipe";
import { LoadingIndicator } from "../../../core/layouts/components/loading-indicator/loading-indicator.component";
import { LoadingService } from "../../../core/services/loading.service";

@Component({
    standalone: true,
    templateUrl: "user-detail.component.html",
    imports: [
        TextOrPipe,
        RouterLink,
        MatIcon,
        SafeDatePipe,
        LoadingIndicator,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserDetailComponent {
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

    private readonly userService = inject(UserService);

    private readonly userResource$ = toObservable(this.id).pipe(
        switchMap(currentId => {
            if (currentId == null) {
                return of(null);
            }

            return this.userService.findById(currentId).pipe(
                catchError(() => of(null)),
            );
        }),
        shareReplay(1),
    );

    protected readonly user = toSignal(this.userResource$, { initialValue: null });
}
