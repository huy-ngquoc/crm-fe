import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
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

@Component({
    standalone: true,
    templateUrl: "role-creation.component.html",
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
export class RoleCreationComponent {
    protected readonly platformService = inject(PlatformService);

    private readonly roleService = inject(RoleService);
    private readonly snackBar = inject(MatSnackBar);
    private readonly router = inject(Router);

    protected readonly creationForm = new FormGroup({
        code: new FormControl("", {
            validators: [Validators.required, Validators.maxLength(20)],
            asyncValidators: RoleValidators.codeUnique(this.roleService),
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

    protected onCreationFormSubmit() {
        if (!this.creationForm.valid) {
            this.creationForm.markAllAsTouched();
            return;
        }

        this.roleService.create(this.creationForm.getRawValue()).subscribe({
            next: _res => {
                this.snackBar.open("Role created successfully!", "Close", { duration: 3000 });
                this.router.navigate(["/roles"]);
            },
            error: err => {
                console.error(err);
                this.snackBar.open("Error creating role. Please try again.", "Close", { duration: 5000, panelClass: "error-snackbar" });
            },
        });
    }
}
