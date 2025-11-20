export type PageMetadata = {
    size: number,
    totalElements: number,
    totalPages: number,
    number: number,
};

export type PagedModel<T, K extends string> = {
    _embedded: {
        [key in K]: T[] | null | undefined
    } | null | undefined;
    page: PageMetadata;
};

export const pageSizeOptions: readonly number[] = [5, 10, 20, 50, 100];
