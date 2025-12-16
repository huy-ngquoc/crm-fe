import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from "@angular/core";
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
import { MatIconModule } from "@angular/material/icon";
import { PlatformService } from "../../../core/services/platform.service";
import { RoleService } from "../data/role.service";
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { RoleValidators } from "../data/role.validators";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { tap, switchMap, of, catchError, finalize, shareReplay } from "rxjs";
import { RoleUpdateFormRawValue } from "../data/role.model";
import { Permission } from "../../../core/enums/permission.enum";

@Component({
    standalone: true,
    templateUrl: "role-update.component.html",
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
    ],
})
export class RoleUpdateComponent {
    protected readonly platformService = inject(PlatformService);

    private readonly roleService = inject(RoleService);
    private readonly snackBar = inject(MatSnackBar);
    private readonly router = inject(Router);

    public readonly idStr = input.required<string>();
    public readonly id = computed(() => {
        const val = this.idStr();
        const num = Number.parseInt(val, 10);

        if (!Number.isSafeInteger(num)) {
            return null;
        }

        return num;
    });

    private readonly _isLoadingRole = signal<boolean>(false);
    protected readonly isLoadingRole = this._isLoadingRole.asReadonly();

    private readonly roleResource$ = toObservable(this.id).pipe(
        tap(() => this._isLoadingRole.set(true)),
        switchMap(currentId => {
            if (currentId == null) {
                this._isLoadingRole.set(false);
                return of(null);
            }

            return this.roleService.findById(currentId).pipe(
                catchError(() => of(null)),
                finalize(() => this._isLoadingRole.set(false)),
            );
        }),
        shareReplay(1),
    );

    protected readonly roleDetailInfo = toSignal(this.roleResource$, { initialValue: null });

    protected readonly updateForm = new FormGroup({
        code: new FormControl("", {
            validators: [Validators.required, Validators.maxLength(20)],
            asyncValidators: RoleValidators.codeUnique(
                this.roleService,
                () => this.roleDetailInfo()?.code,
                this.id),
            nonNullable: true,
        }),
        usersManagement: new FormControl(false, {
            nonNullable: true,
        }),
        rolesManagement: new FormControl(false, {
            nonNullable: true,
        }),
        contactsManagement: new FormControl(false, {
            nonNullable: true,
        }),
        contactsExecution: new FormControl(false, {
            nonNullable: true,
        }),
        salesManagement: new FormControl(false, {
            nonNullable: true,
        }),
        salesExecution: new FormControl(false, {
            nonNullable: true,
        }),
        systemConfiguration: new FormControl(false, {
            nonNullable: true,
        }),
    });

    public constructor() {
        effect(() => {
            this.onUpdateFormReset();
        });
    }

    protected onUpdateFormReset() {
        const role = this.roleDetailInfo();

        if (role == null) {
            this.updateForm.reset();
            return;
        }

        const formRawValue: RoleUpdateFormRawValue = {
            code: role.code,
            usersManagement: role.permissions.has(Permission.USERS_MANAGEMENT),
            rolesManagement: role.permissions.has(Permission.ROLES_MANAGEMENT),
            contactsManagement: role.permissions.has(Permission.CONTACTS_MANAGEMENT),
            contactsExecution: role.permissions.has(Permission.CONTACTS_EXECUTION),
            salesManagement: role.permissions.has(Permission.SALES_MANAGEMENT),
            salesExecution: role.permissions.has(Permission.SALES_EXECUTION),
            systemConfiguration: role.permissions.has(Permission.SYSTEM_CONFIGURATION),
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

        this.roleService.update(currentId, this.updateForm.getRawValue()).subscribe({
            next: _res => {
                this.snackBar.open("Role updated successfully!", "Close", { duration: 3000 });
                this.router.navigate(["/roles"]);
            },
            error: err => {
                console.error(err);
                this.snackBar.open("Error updating role. Please try again.", "Close", { duration: 5000, panelClass: "error-snackbar" });
            },
        });
    }
}
