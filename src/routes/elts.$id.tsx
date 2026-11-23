import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { EltDetailPage } from "@/components/elts/EltDetailPage";
import { pageTitle } from "@/lib/app-config";

const detailSearchSchema = z.object({
  mode: z.enum(["edit", "view"]).optional(),
});

export const Route = createFileRoute("/elts/$id")({
  head: () => ({ meta: [{ title: pageTitle("ELT #") }] }),
  validateSearch: detailSearchSchema,
  component: EltDetailPage,
});
