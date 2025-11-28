import { AbstractControl, AsyncValidatorFn, ValidationErrors } from "@angular/forms";
import { Observable, of, timer, switchMap, map, catchError } from "rxjs";
import { StringUtil } from "../../../shared/utils/string.util";
import { UserService } from "../data/user.service";

export class UserValidators {
    private constructor() {
    }

    public static usernameUnique(
        userService: UserService,
        initialValue?: string | null | (() => string | null | undefined),
        excludeId?: number | null | (() => number | null | undefined),
    ): AsyncValidatorFn {
        return (control: AbstractControl): Observable<ValidationErrors | null> => {
            const username = control.value;
            if (!StringUtil.hasText(username)) {
                return of(null);
            }

            const currentInitialValue = typeof initialValue === "function" ? initialValue() : initialValue;
            if ((currentInitialValue != null) && (username === currentInitialValue)) {
                return of(null);
            }

            const id = typeof excludeId === "function" ? excludeId() : excludeId;
            return timer(1000).pipe(
                switchMap(() => userService.checkUsernameUnique(username, id)),
                map(isUnique => isUnique ? null : { usernameTaken: true }),
                catchError(() => of(null)),
            );
        };
    }

    public static emailUnique(
        userService: UserService,
        initialValue?: string | null | (() => string | null | undefined),
        excludeId?: number | null | (() => number | null | undefined)): AsyncValidatorFn {
        return (control: AbstractControl): Observable<ValidationErrors | null> => {
            const email = control.value;
            if (!StringUtil.hasText(email)) {
                return of(null);
            }

            const currentInitialValue = typeof initialValue === "function" ? initialValue() : initialValue;
            if ((currentInitialValue != null) && (email === currentInitialValue)) {
                return of(null);
            }

            const id = typeof excludeId === "function" ? excludeId() : excludeId;
            return timer(1000).pipe(
                switchMap(() => userService.checkEmailUnique(email, id)),
                map(isUnique => isUnique ? null : { emailTaken: true }),
                catchError(() => of(null)),
            );
        };
    }
}
