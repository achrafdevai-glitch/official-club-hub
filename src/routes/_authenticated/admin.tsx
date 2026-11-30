import { createFileRoute } from "@tanstack/react-router";
import { FrontendAdmin } from "@/components/admin/FrontendAdmin";
import { pageHead } from "@/lib/head";
export const Route = createFileRoute("/_authenticated/admin")({ head: () => ({ meta: [...pageHead("Admin", "Manage temporary CIA club records and preview student documents.").meta, { name: "robots", content: "noindex" }] }), component: FrontendAdmin });
