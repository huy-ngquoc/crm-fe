import { AfterViewInit, Component, ViewChild } from "@angular/core";
import { MatTableDataSource, MatTableModule } from "@angular/material/table";
import { UserBasicInfoResponseDto } from "../dtos/user-basic-info-response.dto";
import { MatSort, MatSortModule } from "@angular/material/sort";
import { TextOrPipe } from "../../../shared/pipes/text-or.pipe";

@Component({
    standalone: true,
    templateUrl: "user.page.html",
    imports: [MatTableModule, TextOrPipe, MatSortModule],
})
export class UserComponent implements AfterViewInit {
    @ViewChild(MatSort)
    protected sort?: MatSort;

    protected readonly displayedColumns: string[] = ["id", "fullName", "username", "email", "salutation", "roleCode", "jobTitle", "managedByFullName"];
    protected readonly responseDto: UserBasicInfoResponseDto[] = [
        {
            id: 1,
            fullName: "Super Admin",
            username: "admin",
            email: "admin@example.com",
            salutation: "NONE",
            roleCode: "SUPER_ADMIN",
            jobTitle: null,
            managedByFullName: null,
        },
        {
            id: 2,
            fullName: "Super Admin2",
            username: "admin2",
            email: "admin2@example.com",
            salutation: "NONE",
            roleCode: "SUPER_ADMIN",
            jobTitle: null,
            managedByFullName: null,
        },
    ];

    protected dataSource: MatTableDataSource<UserBasicInfoResponseDto> = new MatTableDataSource(this.responseDto);

    ngAfterViewInit() {
        this.dataSource.sort = this.sort;
    }
}
