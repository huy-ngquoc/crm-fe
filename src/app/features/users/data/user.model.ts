import { PagedModel } from "../../../shared/models/pagination.model";
import { SortModel } from "../../../shared/models/sort.model";

export const Salutation = {
    NONE: "NONE",
    MR: "MR",
    MRS: "MRS",
    MS: "MS",
    DR: "DR",
    PROF: "PROF",
} as const;

export type Salutation = (typeof Salutation)[keyof typeof Salutation];

export const salutationList: readonly string[] = Object.values(Salutation);

export type UserSimpleInfo = {
    id: number;
    fullName: string;
};

export type UserBasicInfo = {
    id: number;
    fullName: string;
    username: string;
    email: string | null;
    salutation: Salutation;
    roleCode: string;
    jobTitle: string | null;
    managedByFullName: string | null;
    createdAt: string;
    updatedAt: string;
};

export type UserDetailInfo = {
    id: number;
    firstName: string;
    lastName: string;
    username: string;
    email: string | null;
    address: string | null;
    phone: string | null;
    birthDate: string | null;
    salutation: Salutation;
    roleId: number;
    roleCode: string;
    jobTitle: string | null;
    isActive: boolean;
    managedById: number | null;
    managedByFullName: string | null;
    isManager: boolean;
    hiringDate: string;
    terminationDate: string | null;
    createdAt: string;
    updatedAt: string;
};

export type UserPagedModel = PagedModel<UserBasicInfo, "users">;

export type UserListFilterCriteria = {
    pageIndex?: number | null;
    pageSize?: number | null;
    q?: string | null;
    isManager?: boolean | null;
    roleIds?: number[] | null;
    createdFrom?: Date | null;
    createdTo?: Date | null;
    updatedFrom?: Date | null;
    updatedTo?: Date | null;
    sortModel?: SortModel | null;
};

export type UserCreationRequest = {
    firstName: string;
    lastName: string;
    username: string;
    password: string;
    email: string | null;
    address: string | null;
    phone: string | null;
    birthDate: string | null;
    salutation: Salutation;
    roleId: number | null;
    jobTitle: string | null;
    isActive: boolean;
    managedById: number | null;
    isManager: boolean;
    hiringDate: string | null;
    terminationDate: string | null;
};

export type UserCreationFormRawValue = {
    firstName: string;
    lastName: string;
    username: string;
    password: string;
    email: string | null;
    address: string | null;
    phone: string | null;
    birthDate: Date | null;
    salutation: Salutation;
    roleId: number | null;
    jobTitle: string | null;
    isActive: boolean;
    managedById: number | null;
    isManager: boolean;
    hiringDate: Date | null;
    terminationDate: Date | null;
};

export type UserUpdateRequest = {
    firstName: string;
    lastName: string;
    email: string | null;
    address: string | null;
    phone: string | null;
    birthDate: string | null;
    salutation: Salutation;
    roleId: number | null;
    jobTitle: string | null;
    isActive: boolean;
    managedById: number | null;
    isManager: boolean;
    hiringDate: string | null;
    terminationDate: string | null;
};

export type UserUpdateFormRawValue = {
    firstName: string;
    lastName: string;
    email: string | null;
    address: string | null;
    phone: string | null;
    birthDate: Date | null;
    salutation: Salutation;
    roleId: number | null;
    jobTitle: string | null;
    isActive: boolean;
    managedById: number | null;
    isManager: boolean;
    hiringDate: Date | null;
    terminationDate: Date | null;
};

export type UserChangePasswordRequest = {
    newPassword: string
    confirmPassword: string
};

export type UserChangePasswordFormRawValue = {
    newPassword: string
    confirmPassword: string
};

