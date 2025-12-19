import { Component, inject } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { AuthService, LoginRequestDto } from "../../core/services/auth.service";
import { ActivatedRoute, Router } from "@angular/router";
import { LoadingService } from "../../core/services/loading.service";
import { HttpErrorResponse } from "@angular/common/http";

@Component({
    standalone: true,
    templateUrl: "login.component.html",
    imports: [FormsModule, ReactiveFormsModule],
})
export class LoginComponent {
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);

    protected readonly loadingService = inject(LoadingService);

    private readonly authService = inject(AuthService);

    protected readonly loginForm = new FormGroup({
        username: new FormControl("", {
            validators: [Validators.required],
            nonNullable: true,
        }),
        password: new FormControl("", {
            validators: [Validators.required],
            nonNullable: true,
        }),
    });

    protected loginErrorType: "auth" | "server" | "network" | null = null;

    protected onLogin(): void {
        this.loginErrorType = null;

        const val = this.loginForm.getRawValue();

        const requestDto: LoginRequestDto = {
            username: val.username,
            password: val.password,
        };

        this.authService.login(requestDto).subscribe({
            next: () => {
                const returnUrl = this.route.snapshot.queryParamMap.get("redirect") ?? "/";
                this.router.navigateByUrl(returnUrl);
            },
            error: (err: HttpErrorResponse) => {
                if (err.status === 401) {
                    this.loginErrorType = "auth";
                }
                else if (err.status >= 500) {
                    this.loginErrorType = "server";
                }
                else {
                    this.loginErrorType = "network";
                }
            },
        });
    }
}
