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

export type UserBasicInfo = {
    id: number;
    fullName: string;
    username: string;
    email: string;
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
    email: string;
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

export type UserPagedResponse = PagedModel<UserBasicInfo, "users">;

export interface UserListFilterCriteria {
    pageIndex?: number | null;
    pageSize?: number | null;
    q?: string | null;
    roleIds?: number[] | null;
    createdFrom?: Date | null;
    createdTo?: Date | null;
    updatedFrom?: Date | null;
    updatedTo?: Date | null;
    sortModel?: SortModel | null;
}
