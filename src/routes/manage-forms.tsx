import { createFileRoute } from "@tanstack/react-router";
import { ManageFormsPage } from "@/components/manage-forms/ManageFormsPage";
import { pageTitle } from "@/lib/app-config";

export const Route = createFileRoute("/manage-forms")({
  head: () => ({ meta: [{ title: pageTitle("Manage Form") }] }),
  component: ManageFormsPage,
});
