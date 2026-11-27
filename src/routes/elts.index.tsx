import { createFileRoute, redirect } from "@tanstack/react-router";
import { pageTitle } from "@/lib/app-config";
import { eltModuleConfig as cfg } from "@/lib/elt-module";

export const Route = createFileRoute("/elts/")({
  head: () => ({ meta: [{ title: pageTitle("ELT") }] }),
  beforeLoad: () => {
    throw redirect({
      to: cfg.listPath,
      search: cfg.listSearch,
    });
  },
});
