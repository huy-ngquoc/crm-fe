import { RenderMode, ServerRoute } from "@angular/ssr";

export const serverRoutes: ServerRoute[] = [
    {
        path: "roles/:idStr",
        renderMode: RenderMode.Server,
    },
    {
        path: "roles/:idStr/update",
        renderMode: RenderMode.Server
    },
    {
        path: "roles/:idStr/delete",
        renderMode: RenderMode.Server
    },
    {
        path: "users/:idStr",
        renderMode: RenderMode.Server
    },
    {
        path: "users/:idStr/update",
        renderMode: RenderMode.Server
    },
    {
        path: "users/:idStr/change-password",
        renderMode: RenderMode.Server
    },
    {
        path: "contacts/:idStr",
        renderMode: RenderMode.Server
    },
    {
        path: "contacts/:idStr/update",
        renderMode: RenderMode.Server
    },
    {
        path: "**",
        renderMode: RenderMode.Prerender
    }
];