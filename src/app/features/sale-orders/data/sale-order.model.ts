import { PagedModel } from "../../../shared/models/pagination.model";
import { SortModel } from "../../../shared/models/sort.model";

export const Status = {
    CREATED: "CREATED",
    APPROVED: "APPROVED",
    DELIVERED: "DELIVERED",
    CANCELED: "CANCELED",
} as const;

export type Status = (typeof Status)[keyof typeof Status];

export const statusList = Object.values<Status>(Status);

export type SaleOrderBasicInfo = {
    id: number;
    subject: string;
    contactName: string;
    status: Status;
    total: number;
    assignedToFullName: string;
    createdAt: string;
    updatedAt: string;
};

export type SaleOrderPagedModel = PagedModel<SaleOrderBasicInfo, "saleOrders">;

export type SaleOrderListFilterCriteria = {
    pageIndex?: number | null;
    pageSize?: number | null;
    q?: string | null;
    assignedToIds?: number[] | null;
    statuses?: Status[] | null;
    createdFrom?: Date | null;
    createdTo?: Date | null;
    updatedFrom?: Date | null;
    updatedTo?: Date | null;
    sortModel?: SortModel | null;
};

export type SaleOrderDetailinfo = {
    id: number;
    subject: string;
    contactId: number;
    contactName: string;
    status: Status;
    total: number;
    assignedToId: number | null;
    assignedToFullName: string | null;
    createdById: number;
    createdByFullName: string;
    description: string;
    createdAt: string;
    updatedAt: string;
}

export type SaleOrderCreationFormRawValue = {
    subject: string;
    contactId: number | null;
    status: Status;
    total: number;
    assignedToId: number | null;
    description: string;
};

export type SaleOrderCreationRequest = {
    subject: string;
    contactId: number;
    status: Status;
    total: number;
    assignedToId: number;
    description: string;
};

export type SaleOrderUpdateFormRawValue = {
    subject: string;
    contactId: number | null;
    status: Status;
    total: number;
    assignedToId: number | null;
    description: string;
};

export type SaleOrderUpdateRequest = {
    subject: string;
    contactId: number;
    status: Status;
    total: number;
    assignedToId: number;
    description: string;
};
