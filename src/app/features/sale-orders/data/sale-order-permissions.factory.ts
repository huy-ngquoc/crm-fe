import { AuthService } from '../../../core/services/auth.service';
import { Permission } from '../../../core/enums/permission.enum';

export function saleOrderUserPermissionsFactory(authService: AuthService): Permission[] {
    if (authService.hasPermission(Permission.SALES_MANAGEMENT)) {
        return [Permission.SALES_MANAGEMENT, Permission.SALES_EXECUTION];
    } else if (authService.hasPermission(Permission.SALES_EXECUTION)) {
        return [Permission.SALES_EXECUTION];
    } else {
        throw Error("Missing required permission");
    }
}
