import { ChangeDetectionStrategy, Component, computed, inject, input } from "@angular/core";
import { LoadingService } from "../../../core/services/loading.service";
import { RoleService } from "../data/role.service";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { catchError, of, shareReplay, switchMap } from "rxjs";
import { CommonModule } from "@angular/common";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { LoadingIndicator } from "../../../core/layouts/components/loading-indicator/loading-indicator.component";
import { TextOrPipe } from "../../../shared/pipes/text-or.pipe";
import { Permission } from "../../../core/enums/permission.enum";
import { MatIcon } from "@angular/material/icon";

@Component({
    standalone: true,
    templateUrl: "role-detail.component.html",
    imports: [
        CommonModule,
        RouterLink,
        TextOrPipe,
        MatIcon,
        LoadingIndicator,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoleDetailComponent {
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

    private readonly roleService = inject(RoleService);
    protected readonly Permission = Permission;

    private readonly roleResource$ = toObservable(this.id).pipe(
        switchMap(currentId => {
            if (currentId == null) {
                return of(null);
            }

            return this.roleService.findById(currentId).pipe(
                catchError(() => of(null)),
            );
        }),
        shareReplay(1),
    );

    protected readonly role = toSignal(this.roleResource$, { initialValue: null });
}
