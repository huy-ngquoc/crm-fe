import { Component, inject } from "@angular/core";
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { AuthService, LoginRequestDto } from "../../core/services/auth.service";
import { ActivatedRoute, Router } from "@angular/router";

@Component({
    standalone: true,
    templateUrl: "login.component.html",
    imports: [FormsModule, ReactiveFormsModule],
})
export class LoginComponent {
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);
    private readonly authService = inject(AuthService);

    protected readonly form: FormGroup;

    public constructor() {
        const formBuilder = inject(FormBuilder);

        this.form = formBuilder.group({
            username: ["", Validators.required],
            password: ["", Validators.required],
        });
    }

    protected submit(): void {
        const val = this.form.value;

        const requestDto: LoginRequestDto = {
            username: val.username,
            password: val.password,
        };

        this.authService.login(requestDto).subscribe({
            next: () => {
                const returnUrl = this.route.snapshot.queryParamMap.get("redirect") ?? "/";
                this.router.navigateByUrl(returnUrl);
            },
            error: () => {
            },
        });
    }
}
