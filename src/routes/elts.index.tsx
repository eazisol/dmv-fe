import { createFileRoute } from "@tanstack/react-router";
import { EltsListPage } from "@/components/elts/EltsListPage";
import { pageTitle } from "@/lib/app-config";

export const Route = createFileRoute("/elts/")({
  head: () => ({ meta: [{ title: pageTitle("ELT #") }] }),
  component: EltsListPage,
});
