import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ScanManualCreatePage } from "@/components/scans/ScanManualCreatePage";
import { pageTitle } from "@/lib/app-config";

const newSearchSchema = z.object({
  documentType: z.string().optional(),
  customerId: z.string().optional(),
});

export const Route = createFileRoute("/scans/new")({
  head: () => ({ meta: [{ title: pageTitle("Create form") }] }),
  validateSearch: newSearchSchema,
  component: ScanManualCreatePage,
});
