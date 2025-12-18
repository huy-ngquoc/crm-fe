import { ChangeDetectionStrategy, Component } from "@angular/core";

@Component({
    standalone: true,
    templateUrl: "main-footer.component.html",
    selector: "app-main-footer",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [],
})
export class MainFooterComponent {
}
