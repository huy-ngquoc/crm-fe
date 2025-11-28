import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from "@angular/core";
import { LoadingService } from "../../../core/services/loading.service";
import { MatSnackBar, MatSnackBarModule } from "@angular/material/snack-bar";
import { UserService } from "../data/user.service";
import { Router, RouterLink } from "@angular/router";
import { FormGroup, FormControl, Validators, AbstractControl, ValidationErrors, ReactiveFormsModule, FormGroupDirective, NgForm } from "@angular/forms";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { catchError, finalize, of, shareReplay, switchMap, tap } from "rxjs";
import { LoadingIndicator } from "../../../core/layouts/components/loading-indicator/loading-indicator.component";
import { CommonModule } from "@angular/common";
import { MatButtonModule } from "@angular/material/button";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { ErrorStateMatcher } from "@angular/material/core";

class ConfirmPasswordStateMatcher implements ErrorStateMatcher {
    public isErrorState(control: FormControl | null, _form: FormGroupDirective | NgForm | null): boolean {
        if (control?.parent == null) {
            return false;
        }

        if (!control.touched) {
            return false;
        }

        if (control.invalid) {
            return true;
        }

        if (control.parent.hasError("passwordMismatch")) {
            return true;
        }

        return false;
    }
}

@Component({
    standalone: true,
    templateUrl: "user-change-password.component.html",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        LoadingIndicator,
        MatInputModule,
        MatFormFieldModule,
        MatButtonModule,
        MatFormFieldModule,
        ReactiveFormsModule,
        RouterLink,
        MatSnackBarModule,
        MatIconModule,
    ],
})
export class UserChangePasswordComponent {
    protected readonly passwordMatcher = new ConfirmPasswordStateMatcher();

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
    private readonly snackBar = inject(MatSnackBar);
    private readonly router = inject(Router);

    private readonly _isLoadingUser = signal<boolean>(false);
    protected readonly isLoadingUser = this._isLoadingUser.asReadonly();

    private readonly userExistsResource$ = toObservable(this.id).pipe(
        tap(() => this._isLoadingUser.set(true)),
        switchMap(currentId => {
            if (currentId == null) {
                this._isLoadingUser.set(false);
                return of(false);
            }

            return this.userService.checkUserExists(currentId).pipe(
                catchError(() => of(false)),
                finalize(() => this._isLoadingUser.set(false)),
            );
        }),
        shareReplay(1),
    );

    protected readonly isUserExists = toSignal(this.userExistsResource$, { initialValue: false });

    protected readonly changePasswordForm = new FormGroup({
        newPassword: new FormControl("", {
            validators: [Validators.required, Validators.minLength(8), Validators.maxLength(72)],
            nonNullable: true,
        }),
        confirmPassword: new FormControl("", {
            validators: [Validators.required, Validators.minLength(8), Validators.maxLength(72)],
            nonNullable: true,
        }),
    }, {
        validators: this.passwordMatchValidator,
    });

    private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
        const confirmPassword = control.get("confirmPassword")?.value;
        if (confirmPassword == null) {
            return null;
        }

        const password = control.get("newPassword")?.value;
        return (password === confirmPassword) ? null : { passwordMismatch: true };
    }

    protected onChangePasswordFormSubmit() {
        const currentId = this.id();
        if (currentId == null) {
            return;
        }

        if (!this.changePasswordForm.valid) {
            this.changePasswordForm.markAllAsTouched();
            return;
        }

        this.userService.changePassword(currentId, this.changePasswordForm.getRawValue()).subscribe({
            next: _res => {
                this.snackBar.open("Password changed successfully!", "Close", { duration: 3000 });
                this.router.navigate(["/users"]);
            },
            error: err => {
                console.error(err);
                this.snackBar.open("Error changing password. Please try again.", "Close", { duration: 5000, panelClass: "error-snackbar" });
            },
        });
    }
}
