export const Permission = {
    USERS_MANAGEMENT: "USERS_MANAGEMENT",
    ROLES_MANAGEMENT: "ROLES_MANAGEMENT",
    CONTACTS_MANAGEMENT: "CONTACTS_MANAGEMENT",
    CONTACTS_EXECUTION: "CONTACTS_EXECUTION",
    SALES_MANAGEMENT: "SALES_MANAGEMENT",
    SALES_EXECUTION: "SALES_EXECUTION",
    SYSTEM_CONFIGURATION: "SYSTEM_CONFIGURATION",
} as const;

export type Permission = (typeof Permission)[keyof typeof Permission];

const permissionSet = new Set<Permission>(Object.values(Permission));

export function isPermission(value: unknown): value is Permission {
    if (typeof value === "string" && permissionSet.has(value as Permission)) {
        return true;
    }

    console.log(value);
    return false;
}

export function assertIsPermission(value: unknown): asserts value is Permission {
    if (!isPermission(value)) {
        throw new Error("Expected value is Permission");
    }
}

export function toPermission(value: unknown): Permission | null {
    if (isPermission(value)) {
        return value;
    }

    return null;
}

export function isPermissionArray(value: unknown): value is Permission[] {
    return Array.isArray(value) && value.every(isPermission);
}

export function assertIsPermissionArray(value: unknown): asserts value is Permission[] {
    if (!isPermissionArray(value)) {
        throw new Error("Expected value is Permission[]");
    }
}
