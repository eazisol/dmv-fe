import { createFileRoute } from "@tanstack/react-router";
import { EltCreatePage } from "@/components/elts/EltCreatePage";
import { pageTitle } from "@/lib/app-config";

export const Route = createFileRoute("/elts/new")({
  head: () => ({ meta: [{ title: pageTitle("Add ELT #") }] }),
  component: EltCreatePage,
});
