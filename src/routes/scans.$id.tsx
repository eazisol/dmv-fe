import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ScanDetailPage } from "@/components/scans/ScanDetailPage";
import { pageTitle } from "@/lib/app-config";

const detailSearchSchema = z.object({
  mode: z.enum(["edit", "view"]).optional(),
});

export const Route = createFileRoute("/scans/$id")({
  head: () => ({ meta: [{ title: pageTitle("Scan") }] }),
  validateSearch: detailSearchSchema,
  component: ScanDetailPage,
});
