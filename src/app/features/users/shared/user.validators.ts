import { AbstractControl, AsyncValidatorFn, ValidationErrors } from "@angular/forms";
import { Observable, of, timer, switchMap, map, catchError } from "rxjs";
import { StringUtil } from "../../../shared/utils/string.util";
import { UserService } from "../data/user.service";

export class UserValidators {
    private constructor() {
    }

    public static usernameUnique(userService: UserService): AsyncValidatorFn {
        return (control: AbstractControl): Observable<ValidationErrors | null> => {
            const username = control.value;
            if (!StringUtil.hasText(username)) {
                return of(null);
            }

            return timer(1000).pipe(
                switchMap(() => userService.checkUsernameUnique(username)),
                map(isUnique => isUnique ? null : { usernameTaken: true }),
                catchError(() => of(null)),
            );
        };
    }

    public static emailUnique(userService: UserService): AsyncValidatorFn {
        return (control: AbstractControl): Observable<ValidationErrors | null> => {
            const email = control.value;
            if (!StringUtil.hasText(email)) {
                return of(null);
            }

            return timer(1000).pipe(
                switchMap(() => userService.checkEmailUnique(email)),
                map(isUnique => isUnique ? null : { emailTaken: true }),
                catchError(() => of(null)),
            );
        };
    }
}
