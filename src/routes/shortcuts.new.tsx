import { createFileRoute } from "@tanstack/react-router";
import { ShortcutCreatePage } from "@/components/shortcuts/ShortcutCreatePage";
import { pageTitle } from "@/lib/app-config";

export const Route = createFileRoute("/shortcuts/new")({
  head: () => ({ meta: [{ title: pageTitle("Register Shortcut") }] }),
  component: ShortcutCreatePage,
});
