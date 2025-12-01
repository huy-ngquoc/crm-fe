import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, computed, inject, input } from "@angular/core";
import { LoadingIndicator } from "../../../core/layouts/components/loading-indicator/loading-indicator.component";
import { Router, RouterLink } from "@angular/router";
import { LoadingService } from "../../../core/services/loading.service";
import { RoleService } from "../data/role.service";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { catchError, of, shareReplay, switchMap } from "rxjs";
import { MatSnackBar } from "@angular/material/snack-bar";

@Component({
    standalone: true,
    templateUrl: "role-deletion.component.html",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        LoadingIndicator,
        RouterLink
    ],
})
export class RoleDeletionComponent {
    private readonly loadingService = inject(LoadingService);
    protected readonly isLoading = this.loadingService.isLoading;

    private readonly router = inject(Router);
    private readonly snackBar = inject(MatSnackBar);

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
    private readonly isDeletableResource$ = toObservable(this.id).pipe(
        switchMap(currentId => {
            if (currentId == null) {
                return of(null);
            }

            return this.roleService.checkDeletable(currentId).pipe(
                catchError(() => of(null)),
            )
        }),
        shareReplay(1),
    )

    protected readonly isDeletable$ = toSignal(this.isDeletableResource$, { initialValue: null });

    protected onClickDeleteButton() {
        const currentId = this.id();
        if (currentId == null) {
            return;
        }

        this.roleService.deleteById(currentId).subscribe({
            next: _res => {
                this.snackBar.open("Role deleted successfully!", "Close", { duration: 3000 });
                this.router.navigate(["/roles"]);
            },
            error: err => {
                console.error(err);
                this.snackBar.open("Error deleting role. Please try again.", "Close", { duration: 5000, panelClass: "error-snackbar" });
            },
        });
    }
}
