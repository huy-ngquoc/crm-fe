import { AsyncValidatorFn, AbstractControl, ValidationErrors } from "@angular/forms";
import { Observable, of, timer, switchMap, map, catchError } from "rxjs";
import { StringUtil } from "../../../shared/utils/string.util";
import { RoleService } from "./role.service";

export class RoleValidators {
    private constructor() {
    }

    public static codeUnique(
        roleService: RoleService,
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
                switchMap(() => roleService.checkCodeUnique(username, id)),
                map(isUnique => isUnique ? null : { codeTaken: true }),
                catchError(() => of(null)),
            );
        };
    }
}
