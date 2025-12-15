import { inject, Injectable, signal } from "@angular/core";
import { ContactService } from "./contact.service";
import { ContactInfoForSelection, ContactSelectionFilterCriteria } from "./contact.model";
import { finalize } from "rxjs";

@Injectable()
export class ContactOptionsService {
    private readonly contactService = inject(ContactService);

    private readonly _contactList = signal<ContactInfoForSelection[]>([]);
    private readonly _isLoading = signal(false);

    public readonly contactList = this._contactList.asReadonly();
    public readonly isLoading = this._isLoading.asReadonly();

    private isLastPage = false;
    private readonly filterCriteria: ContactSelectionFilterCriteria = {
        pageIndex: 0,
        pageSize: 20,
    };

    public loadNextContacts() {
        if (this._isLoading() || this.isLastPage) {
            return;
        }

        this._isLoading.set(true);

        this.contactService.findAllForSelecton(this.filterCriteria)
            .pipe(
                finalize(() => this._isLoading.set(false)),
            )
            .subscribe({
                next: res => {
                    const newContacts = res._embedded?.contacts ?? [];

                    if ((res.page != null) &&
                        (res.page.number >= (res.page.totalPages - 1))) {
                        this.isLastPage = true;
                    }

                    if (!this.isLastPage) {
                        this.filterCriteria.pageIndex = (this.filterCriteria.pageIndex ?? 0) + 1;
                    }

                    this._contactList.update(current => [...current, ...newContacts]);
                },
                error: err => {
                    console.error("Error loading contacts:", err);
                },
            });
    }

    public reset() {
        this._contactList.set([]);
        this.isLastPage = false;
        this.filterCriteria.pageIndex = 0;
        this.loadNextContacts();
    }
}
