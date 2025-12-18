import { ChangeDetectionStrategy, Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { MainHeaderComponent } from "./main-header/main-header.component";
import { MainSidebarComponent } from "./main-sidebar/main-sidebar.component";
import { MainFooterComponent } from "./main-footer/main-footer.component";

@Component({
    standalone: true,
    selector: "app-main-layout",
    templateUrl: "main-layout.component.html",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterOutlet, MainHeaderComponent, MainSidebarComponent, MainFooterComponent],
})
export class MainLayoutComponent {
}
