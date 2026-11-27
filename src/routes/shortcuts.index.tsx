import { createFileRoute, redirect } from "@tanstack/react-router";
import { pageTitle } from "@/lib/app-config";
import { shortcutModuleConfig as cfg } from "@/lib/shortcut-module";

export const Route = createFileRoute("/shortcuts/")({
  head: () => ({ meta: [{ title: pageTitle("Shortcuts") }] }),
  beforeLoad: () => {
    throw redirect({
      to: cfg.listPath,
      search: cfg.listSearch,
    });
  },
});
