import { RenderMode, ServerRoute } from "@angular/ssr";

export const serverRoutes: ServerRoute[] = [
    {
        path: "roles/:idStr",
        renderMode: RenderMode.Client,
    },
    {
        path: "roles/:idStr/update",
        renderMode: RenderMode.Client
    },
    {
        path: "roles/:idStr/delete",
        renderMode: RenderMode.Client
    },
    {
        path: "users/:idStr",
        renderMode: RenderMode.Client
    },
    {
        path: "users/:idStr/update",
        renderMode: RenderMode.Client
    },
    {
        path: "users/:idStr/change-password",
        renderMode: RenderMode.Client
    },
    {
        path: "contacts/:idStr",
        renderMode: RenderMode.Client
    },
    {
        path: "**",
        renderMode: RenderMode.Prerender
    }
];