import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { MainHeaderComponent } from "./main-header/main-header.component";
import { MainSidebarComponent } from "./main-sidebar/main-sidebar.component";
import { MainFooterComponent } from "./main-footer/main-footer.component";

@Component({
    selector: "app-main-layout",
    imports: [RouterOutlet, MainHeaderComponent, MainSidebarComponent, MainFooterComponent],
    templateUrl: "./main-layout.component.html",
})
export class MainLayoutComponent {
}
