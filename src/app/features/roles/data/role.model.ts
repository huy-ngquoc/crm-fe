import { Permission } from "../../../core/enums/permission.enum";
import { PagedModel } from "../../../shared/models/pagination.model";
import { SortModel } from "../../../shared/models/sort.model";

export type RoleBasicInfo = {
    id: number;
    code: string;
    permissions: Set<Permission>;
    deletable: boolean;
};

export type RolePagedModel = PagedModel<RoleBasicInfo, "roles">;

export type RoleListFilterCriteria = {
    pageIndex?: number | null;
    pageSize?: number | null;
    sortModel?: SortModel | null;
};

export type RoleInfoForSelection = {
    id: number;
    code: string;
};

export type RoleSelectionPagedModel = PagedModel<RoleInfoForSelection, "roles">;

export type RoleSelectionFilterCriteria = {
    pageIndex?: number | null;
    pageSize?: number | null;
    sortModel?: SortModel | null;
};

export type RoleDetailInfo = {
    code: string;
    permissions: Set<Permission>;
    deletable: boolean;
};

export type RoleCreationRequest = {
    code: string;
    permissions: Permission[];
};

export type RoleCreationFormRawValue = {
    code: string;
    usersManagement: boolean;
    rolesManagement: boolean;
    contactsManagement: boolean;
    contactsExecution: boolean;
    salesManagement: boolean;
    salesExecution: boolean;
    systemConfiguration: boolean;
};

export type RoleUpdateRequest = {
    code: string;
    permissions: Permission[];
};

export type RoleUpdateFormRawValue = {
    code: string;
    usersManagement: boolean;
    rolesManagement: boolean;
    contactsManagement: boolean;
    contactsExecution: boolean;
    salesManagement: boolean;
    salesExecution: boolean;
    systemConfiguration: boolean;
};

