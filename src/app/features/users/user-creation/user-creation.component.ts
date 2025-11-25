import { ChangeDetectionStrategy, Component, inject, OnInit } from "@angular/core";
import { UserService } from "../data/user.service";
import { AbstractControl, AsyncValidatorFn, FormControl, FormGroup, FormGroupDirective, NgForm, ReactiveFormsModule, ValidationErrors, Validators } from "@angular/forms";
import { Salutation, salutationList } from "../data/user.model";
import { CommonModule } from "@angular/common";
import { LoadingIndicator } from "../../../core/layouts/components/loading-indicator/loading-indicator.component";
import { MatButtonModule } from "@angular/material/button";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatSelectModule } from "@angular/material/select";
import { Router, RouterLink } from "@angular/router";
import { MatSnackBar, MatSnackBarModule } from "@angular/material/snack-bar";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { RoleOptionsService } from "../../roles/data/role-options.service";
import { UserManagerOptionsService } from "../data/user-manager-options.service";
import { MatIconModule } from "@angular/material/icon";
import { ScrollNearEndDirective } from "../../../core/directives/scroll-near-end.directive";
import { PlatformService } from "../../../core/services/platform.service";
import { ErrorStateMatcher } from "@angular/material/core";
import { catchError, map, Observable, of, switchMap, timer } from "rxjs";
import { StringUtil } from "../../../shared/utils/string.util";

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
    templateUrl: "user-creation.component.html",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        LoadingIndicator,
        MatInputModule,
        MatFormFieldModule,
        MatSelectModule,
        MatButtonModule,
        MatFormFieldModule,
        ReactiveFormsModule,
        RouterLink,
        MatSnackBarModule,
        MatDatepickerModule,
        MatCheckboxModule,
        MatIconModule,
        ScrollNearEndDirective,
    ],
    providers: [
        RoleOptionsService,
        UserManagerOptionsService,
    ],
})
export class UserCreationComponent {
    protected readonly passwordMatcher = new ConfirmPasswordStateMatcher();

    protected readonly platformService = inject(PlatformService);
    protected readonly roleOptionsService = inject(RoleOptionsService);
    protected readonly userManagerOptionsService = inject(UserManagerOptionsService);

    private readonly userService = inject(UserService);
    private readonly snackBar = inject(MatSnackBar);
    private readonly router = inject(Router);

    protected readonly today = new Date();
    protected readonly minDate = new Date(0);

    protected readonly salutationList = salutationList;

    protected readonly creationForm = new FormGroup({
        firstName: new FormControl("", {
            validators: [Validators.required, Validators.minLength(2), Validators.maxLength(30)],
            nonNullable: true,
        }),
        lastName: new FormControl("", {
            validators: [Validators.required, Validators.minLength(2), Validators.maxLength(30)],
            nonNullable: true,
        }),
        username: new FormControl("", {
            validators: [Validators.required, Validators.minLength(2), Validators.maxLength(30)],
            asyncValidators: [this.usernameUniqueValidator()],
            nonNullable: true,
        }),
        password: new FormControl("", {
            validators: [Validators.required, Validators.minLength(8), Validators.maxLength(72)],
            nonNullable: true,
        }),
        confirmPassword: new FormControl("", {
            validators: [Validators.required, Validators.minLength(8), Validators.maxLength(72)],
            nonNullable: true,
        }),
        email: new FormControl<string | null>(null, {
            validators: [Validators.email, Validators.minLength(2), Validators.maxLength(100)],
            asyncValidators: [this.emailUniqueValidator()],
        }),
        address: new FormControl<string | null>(null, {
            validators: [Validators.pattern(/\S/), Validators.minLength(2), Validators.maxLength(200)],
        }),
        phone: new FormControl<string | null>(null, {
            validators: [Validators.pattern(/\S/), Validators.minLength(2), Validators.maxLength(15)],
        }),
        birthDate: new FormControl<Date | null>(null),
        salutation: new FormControl<Salutation>(Salutation.NONE, {
            validators: Validators.required,
            nonNullable: true,
        }),
        roleId: new FormControl<number | null>(null, {
            validators: Validators.required,
        }),
        jobTitle: new FormControl<string | null>(null, {
            validators: [Validators.pattern(/\S/), Validators.minLength(2), Validators.maxLength(40)],
        }),
        isActive: new FormControl<boolean>(true, {
            nonNullable: true,
        }),
        managedById: new FormControl<number | null>(null),
        isManager: new FormControl<boolean>(false, {
            nonNullable: true,
        }),
        hiringDate: new FormControl<Date | null>(null),
        terminationDate: new FormControl<Date | null>(null),
    }, {
        validators: this.passwordMatchValidator,
    });

    private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
        const confirmPassword = control.get("confirmPassword")?.value;
        if (confirmPassword == null) {
            return null;
        }

        const password = control.get("password")?.value;
        return (password === confirmPassword) ? null : { passwordMismatch: true };
    }

    private usernameUniqueValidator(): AsyncValidatorFn {
        return (control: AbstractControl): Observable<ValidationErrors | null> => {
            const username = control.value;
            if (!StringUtil.hasText(username)) {
                return of(null);
            }

            return timer(1000).pipe(
                switchMap(() => this.userService.checkUsernameUnique(username)),
                map(isUnique => isUnique ? null : { usernameTaken: true }),
                catchError(() => of(null)),
            );
        };
    }

    private emailUniqueValidator(): AsyncValidatorFn {
        return (control: AbstractControl): Observable<ValidationErrors | null> => {
            const email = control.value;
            if (!StringUtil.hasText(email)) {
                return of(null);
            }

            return timer(1000).pipe(
                switchMap(() => this.userService.checkEmailUnique(email)),
                map(isUnique => isUnique ? null : { emailTaken: true }),
                catchError(() => of(null)),
            );
        };
    }

    protected onCreationFormSubmit() {
        if (this.creationForm.valid) {
            this.userService.create(this.creationForm.getRawValue()).subscribe({
                next: _res => {
                    this.snackBar.open("User created successfully!", "Close", { duration: 3000 });
                    this.router.navigate(["/users"]);
                },
                error: err => {
                    console.error(err);
                    this.snackBar.open("Error creating user. Please try again.", "Close", { duration: 5000, panelClass: "error-snackbar" });
                },
            });
        } else {
            this.creationForm.markAllAsTouched();
        }
    }
}
