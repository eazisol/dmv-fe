import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { CustomerDetailPage } from "@/components/customers/CustomerDetailPage";
import { pageTitle } from "@/lib/app-config";

const detailSearchSchema = z.object({
  mode: z.enum(["edit", "view"]).optional(),
});

export const Route = createFileRoute("/customers/$id")({
  head: () => ({ meta: [{ title: pageTitle("Customer") }] }),
  validateSearch: detailSearchSchema,
  component: CustomerDetailPage,
});
