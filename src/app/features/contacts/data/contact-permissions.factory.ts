import { AuthService } from '../../../core/services/auth.service';
import { Permission } from '../../../core/enums/permission.enum';

export function contactUserPermissionsFactory(authService: AuthService): Permission[] {
    if (authService.hasPermission(Permission.CONTACTS_MANAGEMENT)) {
        return [Permission.CONTACTS_MANAGEMENT, Permission.CONTACTS_EXECUTION];
    } else if (authService.hasPermission(Permission.CONTACTS_EXECUTION)) {
        return [Permission.CONTACTS_EXECUTION];
    } else {
        throw Error("Missing required permission");
    }
}
