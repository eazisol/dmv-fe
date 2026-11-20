import { createFileRoute } from "@tanstack/react-router";
import { ShortcutsListPage } from "@/components/shortcuts/ShortcutsListPage";
import { pageTitle } from "@/lib/app-config";

export const Route = createFileRoute("/shortcuts/")({
  head: () => ({ meta: [{ title: pageTitle("Shortcuts") }] }),
  component: ShortcutsListPage,
});
