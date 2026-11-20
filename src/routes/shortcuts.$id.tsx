import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ShortcutDetailPage } from "@/components/shortcuts/ShortcutDetailPage";
import { pageTitle } from "@/lib/app-config";

const detailSearchSchema = z.object({
  mode: z.enum(["edit", "view"]).optional(),
});

export const Route = createFileRoute("/shortcuts/$id")({
  head: () => ({ meta: [{ title: pageTitle("Shortcut") }] }),
  validateSearch: detailSearchSchema,
  component: ShortcutDetailPage,
});
