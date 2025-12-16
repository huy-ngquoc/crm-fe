import { Component, inject } from "@angular/core";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { AuthService } from "../../../services/auth.service";
import { TextOrPipe } from "../../../../shared/pipes/text-or.pipe";
import { Permission } from "../../../enums/permission.enum";

@Component({
    standalone: true,
    selector: "app-main-sidebar",
    imports: [
        RouterLink,
        RouterLinkActive,
        TextOrPipe],
    templateUrl: "main-sidebar.component.html",
})
export class MainSidebarComponent {
    protected readonly authService = inject(AuthService);
    protected readonly username = this.authService.getUsername();

    protected readonly Permission = Permission;
}
