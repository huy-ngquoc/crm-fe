export interface UserBasicInfoResponseDto {
    id: number,
    fullName: string,
    username: string,
    email: string,
    salutation: string,
    roleCode: string,
    jobTitle: string | null,
    managedByFullName: string | null,
}
