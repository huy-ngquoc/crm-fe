import {
    ChangeDetectionStrategy,
    Component,
    computed,
    effect,
    inject,
    input,
    signal
} from "@angular/core";
import { PlatformService } from "../../../core/services/platform.service";
import { UserOptionsService } from "../../users/data/user-options.service";
import { ContactService } from "../data/contact.service";
import { MatSnackBar, MatSnackBarModule } from "@angular/material/snack-bar";
import { Router, RouterLink } from "@angular/router";
import { Salutation, salutationList } from "../../users/data/user.model";
import { ContactUpdateFormRawValue, LeadSource, leadSourceList } from "../data/contact.model";
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from "@angular/forms";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import {
    tap,
    switchMap,
    of,
    catchError,
    finalize,
    shareReplay
} from "rxjs";
import { LoadingService } from "../../../core/services/loading.service";
import { DateUtil } from "../../../shared/utils/date.util";
import { CommonModule } from "@angular/common";
import { LoadingIndicator } from "../../../core/layouts/components/loading-indicator/loading-indicator.component";
import { ScrollNearEndDirective } from "../../../core/directives/scroll-near-end.directive";
import { MatButtonModule } from "@angular/material/button";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatSelectModule } from "@angular/material/select";
import { AuthService } from "../../../core/services/auth.service";
import { contactUserPermissionsFactory } from "../data/contact-permissions.factory";

@Component({
    standalone: true,
    templateUrl: "contact-update.component.html",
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
export class ContactUpdateComponent {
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
    protected readonly userOptionsService = inject(UserOptionsService);

    private readonly snackBar = inject(MatSnackBar);
    private readonly router = inject(Router);

    protected readonly today = new Date();
    protected readonly minDate = new Date(0);

    protected readonly salutationList = salutationList;
    protected readonly leadSourceList = leadSourceList;

    private readonly contactService = inject(ContactService);
    private readonly _isLoadingContact = signal<boolean>(false);
    protected readonly isLoadingContact = this._isLoadingContact.asReadonly();

    private readonly contactResource$ = toObservable(this.id).pipe(
        tap(() => this._isLoadingContact.set(true)),
        switchMap(currentId => {
            if (currentId == null) {
                this._isLoadingContact.set(false);
                return of(null);
            }

            return this.contactService.findById(currentId).pipe(
                catchError(() => of(null)),
                finalize(() => this._isLoadingContact.set(false)),
            );
        }),
        shareReplay(1),
    );

    protected readonly contactDetailInfo = toSignal(this.contactResource$, { initialValue: null });

    protected readonly updateForm = new FormGroup({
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

    public constructor() {
        effect(() => {
            const contact = this.contactDetailInfo();

            if (contact == null) {
                return;
            }

            const formRawData: ContactUpdateFormRawValue = {
                ...contact,
                birthDate: DateUtil.fromIsoDateString(contact.birthDate),
            }

            this.updateForm.reset(formRawData);
            this.updateForm.markAsPristine();
        })
    }

    protected onUpdateFormReset() {
        const contact = this.contactDetailInfo();

        if (contact == null) {
            this.updateForm.reset();
            return;
        }

        const formRawData: ContactUpdateFormRawValue = {
            ...contact,
            birthDate: DateUtil.fromIsoDateString(contact.birthDate),
        };

        this.updateForm.reset(formRawData);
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

        this.contactService.update(currentId, this.updateForm.getRawValue()).subscribe({
            next: _res => {
                this.snackBar.open("Contact updated successfully!", "Close", { duration: 3000 });
                this.router.navigate(["/contacts"]);
            },
            error: err => {
                console.error(err);
                this.snackBar.open("Error updating contact. Please try again.", "Close", { duration: 5000, panelClass: "error-snackbar" });
            },
        });
    }
}
