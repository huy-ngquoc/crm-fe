import { PagedModel } from "../../../shared/models/pagination.model";
import { SortModel } from "../../../shared/models/sort.model";
import { Salutation } from "../../users/data/user.model";

export const LeadSource = {
    EXISTING_CUSTOMER: "EXISTING_CUSTOMER",
    PARTNER: "PARTNER",
    CONFERENCE: "CONFERENCE",
    WEBSITE: "WEBSITE",
    WORD_OF_MOUTH: "WORD_OF_MOUTH",
    OTHER: "OTHER",
} as const;

export type LeadSource = (typeof LeadSource)[keyof typeof LeadSource];

export const leadSourceList = Object.values<LeadSource>(LeadSource);

export type ContactInfoForSelection = {
    id: number;
    name: string;
};

export type ContactSelectionPagedModel = PagedModel<ContactInfoForSelection, "contacts">;

export type ContactSelectionFilterCriteria = {
    pageIndex?: number | null;
    pageSize?: number | null;
    q?: string | null;
    leadSources?: LeadSource[] | null;
    assignedToIds?: number[] | null;
    createdFrom?: Date | null;
    createdTo?: Date | null;
    updatedFrom?: Date | null;
    updatedTo?: Date | null;
    sortModel?: SortModel | null;
};

export type ContactBasicInfo = {
    id: number;
    name: string;
    salutation: Salutation;
    leadSource: LeadSource;
    assignedToFullName: string;
    createdAt: string;
    updatedAt: string;
};

export type ContactDetailInfo = {
    id: number;
    name: string;
    salutation: Salutation;
    phone: string;
    email: string | null;
    organization: string | null;
    birthDate: string | null;
    leadSource: LeadSource;
    assignedToId: number;
    assignedToFullName: string;
    createdById: number;
    createdByFullName: string;
    address: string | null;
    description: string | null;
    createdAt: string;
    updatedAt: string;
};

export type ContactPagedModel = PagedModel<ContactBasicInfo, "contacts">;

export type ContactListFilterCriteria = {
    pageIndex?: number | null;
    pageSize?: number | null;
    q?: string | null;
    leadSources?: LeadSource[] | null;
    assignedToIds?: number[] | null;
    createdFrom?: Date | null;
    createdTo?: Date | null;
    updatedFrom?: Date | null;
    updatedTo?: Date | null;
    sortModel?: SortModel | null;
};

export type ContactCreationRequest = {
    name: string;
    salutation: Salutation;
    phone: string;
    email: string | null;
    organization: string | null;
    birthDate: string | null;
    leadSource: LeadSource;
    assignedToId: number;
    address: string | null;
    description: string | null;
};

export type ContactCreationFormRawValue = {
    name: string;
    salutation: Salutation;
    phone: string;
    email: string | null;
    organization: string | null;
    birthDate: Date | null;
    leadSource: LeadSource;
    assignedToId: number | null;
    address: string | null;
    description: string | null;
};

export type ContactUpdateRequest = {
    name: string;
    salutation: Salutation;
    phone: string;
    email: string | null;
    organization: string | null;
    birthDate: string | null;
    leadSource: LeadSource;
    assignedToId: number;
    address: string | null;
    description: string | null;
};

export type ContactUpdateFormRawValue = {
    name: string;
    salutation: Salutation;
    phone: string;
    email: string | null;
    organization: string | null;
    birthDate: Date | null;
    leadSource: LeadSource;
    assignedToId: number | null;
    address: string | null;
    description: string | null;
};
