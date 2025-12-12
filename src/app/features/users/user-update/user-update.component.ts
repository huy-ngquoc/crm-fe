import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from "@angular/core";
import { PlatformService } from "../../../core/services/platform.service";
import { RoleOptionsService } from "../../roles/data/role-options.service";
import { UserService } from "../data/user.service";
import { MatSnackBar, MatSnackBarModule } from "@angular/material/snack-bar";
import { Router, RouterLink } from "@angular/router";
import { Salutation, salutationList, UserUpdateFormRawValue } from "../data/user.model";
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { LoadingIndicator } from "../../../core/layouts/components/loading-indicator/loading-indicator.component";
import { ScrollNearEndDirective } from "../../../core/directives/scroll-near-end.directive";
import { MatButtonModule } from "@angular/material/button";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatSelectModule } from "@angular/material/select";
import { LoadingService } from "../../../core/services/loading.service";
import { UserValidators } from "../data/user.validators";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { switchMap, of, catchError, shareReplay, tap, finalize } from "rxjs";
import { DateUtil } from "../../../shared/utils/date.util";
import { UserOptionsService } from "../data/user-options.service";

@Component({
    standalone: true,
    templateUrl: "user-update.component.html",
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
        UserOptionsService,
        { provide: UserOptionsService.IS_MANAGER_TOKEN, useValue: true }
    ],
})
export class UserUpdateComponent {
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

    protected readonly platformService = inject(PlatformService);
    protected readonly roleOptionsService = inject(RoleOptionsService);
    protected readonly userOptionsService = inject(UserOptionsService);

    private readonly userService = inject(UserService);
    private readonly snackBar = inject(MatSnackBar);
    private readonly router = inject(Router);

    protected readonly today = new Date();
    protected readonly minDate = new Date(0);

    protected readonly salutationList = salutationList;

    private readonly _isLoadingUser = signal<boolean>(false);
    protected readonly isLoadingUser = this._isLoadingUser.asReadonly();

    private readonly userResource$ = toObservable(this.id).pipe(
        tap(() => this._isLoadingUser.set(true)),
        switchMap(currentId => {
            if (currentId == null) {
                this._isLoadingUser.set(false);
                return of(null);
            }

            return this.userService.findById(currentId).pipe(
                catchError(() => of(null)),
                finalize(() => this._isLoadingUser.set(false)),
            );
        }),
        shareReplay(1),
    );

    protected readonly userDetailInfo = toSignal(this.userResource$, { initialValue: null });

    protected readonly updateForm = new FormGroup({
        firstName: new FormControl("", {
            validators: [Validators.required, Validators.minLength(2), Validators.maxLength(30)],
            nonNullable: true,
        }),
        lastName: new FormControl("", {
            validators: [Validators.required, Validators.minLength(2), Validators.maxLength(30)],
            nonNullable: true,
        }),
        email: new FormControl<string | null>(null, {
            validators: [Validators.email, Validators.minLength(2), Validators.maxLength(100)],
            asyncValidators: [UserValidators.emailUnique(
                this.userService,
                () => this.userDetailInfo()?.email,
                this.id)],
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
    });

    public constructor() {
        effect(() => {
            const user = this.userDetailInfo();

            if (user == null) {
                return;
            }

            const formRawData: UserUpdateFormRawValue = {
                ...user,
                birthDate: DateUtil.fromIsoDateString(user.birthDate),
                hiringDate: DateUtil.fromIsoDateString(user.hiringDate),
                terminationDate: DateUtil.fromIsoDateString(user.terminationDate),
            };

            this.updateForm.reset(formRawData);
            this.updateForm.markAsPristine();
        });
    }

    protected onUpdateFormReset() {
        const user = this.userDetailInfo();

        if (user == null) {
            this.updateForm.reset();
            return;
        }

        const formRawValue: UserUpdateFormRawValue = {
            ...user,
            birthDate: DateUtil.fromIsoDateString(user.birthDate),
            hiringDate: DateUtil.fromIsoDateString(user.hiringDate),
            terminationDate: DateUtil.fromIsoDateString(user.terminationDate),
        };

        this.updateForm.reset(formRawValue);
        this.updateForm.markAsPristine();
    }

    protected onUpdateFormSubmit() {
        const currentId = this.id();
        if (currentId == null) {
            return;
        }

        if (!this.updateForm.valid) {
            this.updateForm.markAllAsTouched();
            return;
        }

        this.userService.update(currentId, this.updateForm.getRawValue()).subscribe({
            next: _res => {
                this.snackBar.open("User updated successfully!", "Close", { duration: 3000 });
                this.router.navigate(["/users"]);
            },
            error: err => {
                console.error(err);
                this.snackBar.open("Error updating user. Please try again.", "Close", { duration: 5000, panelClass: "error-snackbar" });
            },
        });
    }
}
