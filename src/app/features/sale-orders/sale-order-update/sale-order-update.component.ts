import {
    ChangeDetectionStrategy,
    Component,
    computed,
    effect,
    inject,
    input,
    signal
} from "@angular/core";
import { LoadingService } from "../../../core/services/loading.service";
import { PlatformService } from "../../../core/services/platform.service";
import { SaleOrderUpdateFormRawValue, Status, statusList } from "../data/sale-order.model";
import { MatSnackBar, MatSnackBarModule } from "@angular/material/snack-bar";
import { ContactOptionsService } from "../../contacts/data/contact-options.service";
import { UserOptionsService } from "../../users/data/user-options.service";
import { SaleOrderService } from "../data/sale-order.service";
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from "@angular/forms";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { catchError, finalize, of, shareReplay, switchAll, switchMap, tap } from "rxjs";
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
import { Permission } from "../../../core/enums/permission.enum";

@Component({
    standalone: true,
    templateUrl: "sale-order-update.component.html",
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
        { provide: UserOptionsService.USER_PERMISSIONS_TOKEN, useValue: Permission.SALES_MANAGEMENT },
        ContactOptionsService,
    ]
})
export class SaleOrderUpdateComponent {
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
    protected readonly assigneeOptionsService = inject(UserOptionsService);
    protected readonly contactOptionsService = inject(ContactOptionsService);

    private readonly snackBar = inject(MatSnackBar);
    private readonly router = inject(Router);

    protected readonly statusList = statusList;

    private readonly saleOrderService = inject(SaleOrderService);
    private readonly _isLoadingSaleOrder = signal<boolean>(false);
    protected readonly isLoadingSaleOrder = this._isLoadingSaleOrder.asReadonly();

    private readonly saleOrderResource$ = toObservable(this.id).pipe(
        tap(() => this._isLoadingSaleOrder.set(true)),
        switchMap(currentId => {
            if (currentId == null) {
                this._isLoadingSaleOrder.set(true);
                return of(null);
            }

            return this.saleOrderService.findById(currentId).pipe(
                catchError(() => of(null)),
                finalize(() => this._isLoadingSaleOrder.set(false)),
            );
        }),
        shareReplay(1),
    );

    protected readonly saleOrderDetailInfo = toSignal(this.saleOrderResource$, { initialValue: null });

    protected readonly updateForm = new FormGroup({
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

    public constructor() {
        effect(() => {
            const saleOrder = this.saleOrderDetailInfo();

            if (saleOrder == null) {
                return;
            }

            const formRawData: SaleOrderUpdateFormRawValue = {
                ...saleOrder,
            }

            this.updateForm.reset(formRawData);
            this.updateForm.markAsPristine();
        })
    }

    protected onUpdateFormReset() {
        const saleOrder = this.saleOrderDetailInfo();

        if (saleOrder == null) {
            this.updateForm.reset();
            return;
        }

        const formRawData: SaleOrderUpdateFormRawValue = {
            ...saleOrder,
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

        this.saleOrderService.update(currentId, this.updateForm.getRawValue()).subscribe({
            next: _res => {
                this.snackBar.open("Sale order updated successfully!", "Close", { duration: 3000 });
                this.router.navigate(["/sale-orders"]);
            },
            error: err => {
                console.error(err);
                this.snackBar.open("Error updating sale order. Please try again.", "Close", { duration: 5000, panelClass: "error-snackbar" });
            },
        })
    }
}
