import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ManageFormsPage } from "@/components/manage-forms/ManageFormsPage";
import { pageTitle } from "@/lib/app-config";

const manageFormsSearchSchema = z.object({
  tab: z.enum(["elt", "shortcut"]).optional().catch("elt"),
});

export const Route = createFileRoute("/manage-forms")({
  head: () => ({ meta: [{ title: pageTitle("Manage Form") }] }),
  validateSearch: manageFormsSearchSchema,
  component: ManageFormsPage,
});
