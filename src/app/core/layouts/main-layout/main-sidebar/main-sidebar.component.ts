import { Component } from "@angular/core";
import { RouterLink, RouterLinkActive } from "@angular/router";

@Component({
    standalone: true,
    selector: "app-main-sidebar",
    imports: [RouterLink, RouterLinkActive],
    templateUrl: "./main-sidebar.component.html",
})
export class MainSidebarComponent {
}
