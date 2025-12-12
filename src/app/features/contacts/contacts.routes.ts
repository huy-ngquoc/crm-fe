import { Routes } from "@angular/router";

export const CONTACT_ROUTES: Routes = [
    {
        path: "",
        loadComponent: () => import("./contact-list/contact-list.component").then(m => m.ContactListComponent),
    },
    {
        path: "create",
        loadComponent: () => import("./contact-creation/contact-creation.component").then(m => m.ContactCreationComponent),
    },
    {
        path: ":idStr",
        children: [
            {
                path: "",
                loadComponent: () => import("./contact-detail/contact-detail.component").then(m => m.ContactDetailComponent),
            },
            {
                path: "update",
                loadComponent: () => import("./contact-update/contact-update.component").then(m => m.ContactUpdateComponent),
            },
        ]
    }
]