import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { PlatformService } from "../../../core/services/platform.service";
import { MatSnackBar, MatSnackBarModule } from "@angular/material/snack-bar";
import { UserOptionsService } from "../../users/data/user-options.service";
import { Permission } from "../../../core/enums/permission.enum";
import { ContactOptionsService } from "../../contacts/data/contact-options.service";
import { SaleOrderService } from "../data/sale-order.service";
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from "@angular/forms";
import { Status, statusList } from "../data/sale-order.model";
import { CommonModule } from "@angular/common";
import { MatButtonModule } from "@angular/material/button";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatSelectModule } from "@angular/material/select";
import { Router, RouterLink } from "@angular/router";
import { ScrollNearEndDirective } from "../../../core/directives/scroll-near-end.directive";
import { LoadingIndicator } from "../../../core/layouts/components/loading-indicator/loading-indicator.component";
import { saleOrderUserPermissionsFactory } from "../data/sale-order-permissions.factory";
import { AuthService } from "../../../core/services/auth.service";

@Component({
    standalone: true,
    templateUrl: "sale-order-creation.component.html",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        LoadingIndicator,
        ReactiveFormsModule,
        MatInputModule,
        MatFormFieldModule,
        MatButtonModule,
        RouterLink,
        MatSnackBarModule,
        MatSnackBarModule,
        MatIconModule,
        MatSelectModule,
        ScrollNearEndDirective,
        MatDatepickerModule,
    ],
    providers: [
        UserOptionsService,
        {
            provide: UserOptionsService.USER_PERMISSIONS_TOKEN,
            useFactory: saleOrderUserPermissionsFactory,
            deps: [AuthService],
        },
        ContactOptionsService,
    ]
})
export class SaleOrderCreationComponent {
    protected readonly platformService = inject(PlatformService);
    protected readonly assigneeOptionsService = inject(UserOptionsService);
    protected readonly contactOptionsService = inject(ContactOptionsService);

    private readonly snackBar = inject(MatSnackBar);
    private readonly router = inject(Router);

    protected readonly statusList = statusList;

    private readonly saleOrderService = inject(SaleOrderService);

    protected readonly creationForm = new FormGroup({
        subject: new FormControl("", {
            validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)],
            nonNullable: true,
        }),
        contactId: new FormControl<number | null>(null, {
            validators: [Validators.required],
            nonNullable: true,
        }),
        status: new FormControl<Status>(Status.CREATED, {
            validators: [Validators.required],
            nonNullable: true,
        }),
        total: new FormControl(0, {
            validators: [Validators.required, Validators.min(0)],
            nonNullable: true,
        }),
        assignedToId: new FormControl<number | null>(null, {
            validators: [Validators.required],
            nonNullable: true,
        }),
        description: new FormControl("", {
            validators: [Validators.required, Validators.minLength(10), Validators.maxLength(1000)],
            nonNullable: true,
        })
    });

    protected onCreationFormSubmit() {
        if (!this.creationForm.valid) {
            this.creationForm.markAllAsTouched();
            return;
        }

        this.saleOrderService.create(this.creationForm.getRawValue()).subscribe({
            next: _res => {
                this.snackBar.open("Contact created successfully!", "Close", { duration: 3000 });
                this.router.navigate(["/sale-orders"]);
            },
            error: err => {
                console.error(err);
                this.snackBar.open("Error creating contact. Please try again.", "Close", { duration: 5000, panelClass: "error-snackbar" });
            },
        });
    }
}
