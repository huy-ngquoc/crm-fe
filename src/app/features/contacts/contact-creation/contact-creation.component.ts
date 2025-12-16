import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { PlatformService } from "../../../core/services/platform.service";
import { UserService } from "../../users/data/user.service";
import { MatSnackBar, MatSnackBarModule } from "@angular/material/snack-bar";
import { Router, RouterLink } from "@angular/router";
import { Salutation, salutationList } from "../../users/data/user.model";
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { LeadSource, leadSourceList } from "../data/contact.model";
import { LoadingIndicator } from "../../../core/layouts/components/loading-indicator/loading-indicator.component";
import { MatInputModule } from "@angular/material/input";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { ScrollNearEndDirective } from "../../../core/directives/scroll-near-end.directive";
import { MatSelectModule } from "@angular/material/select";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { UserOptionsService } from "../../users/data/user-options.service";
import { ContactService } from "../data/contact.service";
import { contactUserPermissionsFactory } from "../data/contact-permissions.factory";
import { AuthService } from "../../../core/services/auth.service";

@Component({
    standalone: true,
    templateUrl: "contact-creation.component.html",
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
    ], providers: [
        UserOptionsService,
        {
            provide: UserOptionsService.USER_PERMISSIONS_TOKEN,
            useFactory: contactUserPermissionsFactory,
            deps: [AuthService],
        }
    ],
})
export class ContactCreationComponent {
    protected readonly platformService = inject(PlatformService);
    protected readonly userOptionsService = inject(UserOptionsService);
    protected readonly contactService = inject(ContactService);

    private readonly snackBar = inject(MatSnackBar);
    private readonly router = inject(Router);

    protected readonly today = new Date();
    protected readonly minDate = new Date(0);

    protected readonly salutationList = salutationList;
    protected readonly leadSourceList = leadSourceList;

    protected readonly creationForm = new FormGroup({
        name: new FormControl("", {
            validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)],
            nonNullable: true,
        }),
        salutation: new FormControl<Salutation>(Salutation.NONE, {
            validators: [Validators.required],
            nonNullable: true,
        }),
        phone: new FormControl("", {
            validators: [Validators.required, Validators.minLength(5), Validators.maxLength(15)],
            nonNullable: true,
        }),
        email: new FormControl<string | null>(null, {
            validators: [Validators.email, Validators.minLength(2), Validators.maxLength(100)],
        }),
        organization: new FormControl<string | null>(null, {
            validators: [Validators.minLength(2), Validators.maxLength(100)],
        }),
        birthDate: new FormControl<Date | null>(null),
        leadSource: new FormControl<LeadSource>(LeadSource.OTHER, {
            validators: [Validators.required],
            nonNullable: true,
        }),
        assignedToId: new FormControl<number | null>(null, {
            validators: [Validators.required],
            nonNullable: true,
        }),
        address: new FormControl<string | null>(null, {
            validators: [Validators.minLength(2), Validators.maxLength(200)],
        }),
        description: new FormControl<string | null>(null, {
            validators: [Validators.minLength(10), Validators.maxLength(10000)],
        })
    });

    protected onCreationFormSubmit() {
        if (!this.creationForm.valid) {
            this.creationForm.markAllAsTouched();
            return;
        }

        this.contactService.create(this.creationForm.getRawValue()).subscribe({
            next: _res => {
                this.snackBar.open("Contact created successfully!", "Close", { duration: 3000 });
                this.router.navigate(["/contacts"]);
            },
            error: err => {
                console.error(err);
                this.snackBar.open("Error creating contact. Please try again.", "Close", { duration: 5000, panelClass: "error-snackbar" });
            },
        });
    }
}
