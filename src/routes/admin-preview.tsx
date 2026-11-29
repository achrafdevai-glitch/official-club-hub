import { createFileRoute } from "@tanstack/react-router";
import { FrontendAdmin } from "@/components/admin/FrontendAdmin";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/admin-preview")({
  head: () => ({
    ...pageHead("Admin preview", "Preview CIA club administration with temporary sample records."),
    meta: [
      ...pageHead("Admin preview", "Preview CIA club administration with temporary sample records.")
        .meta,
      { name: "robots", content: "noindex" },
    ],
  }),
  component: FrontendAdmin,
});
