import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";
import { toSignal } from "@angular/core/rxjs-interop";

@Injectable({ providedIn: "root" })
export class LoadingService {
    private readonly loadingSubject = new BehaviorSubject<boolean>(false);

    public readonly isLoading = toSignal(this.loadingSubject, { initialValue: false });

    public loadingOn() {
        this.loadingSubject.next(true);
    }

    public loadingOff() {
        this.loadingSubject.next(false);
    }

}
