export const Permission = {
    USERS_MANAGEMENT: "USERS_MANAGEMENT",
    ROLES_MANAGEMENT: "ROLES_MANAGEMENT",
    CONTACTS_MANAGEMENT: "CONTACTS_MANAGEMENT",
    SALES_MANAGEMENT: "SALES_MANAGEMENT",
    SYSTEM_CONFIGURATION: "SYSTEM_CONFIGURATION",
} as const;

export type Permission = (typeof Permission)[keyof typeof Permission];

const permissionSet = new Set<string>(Object.values(Permission));

export function isPermission(value: unknown): value is Permission {
    return typeof value === "string" && permissionSet.has(value);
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
