import { createFileRoute } from "@tanstack/react-router";
import { CustomerCreatePage } from "@/components/customers/CustomerCreatePage";
import { pageTitle } from "@/lib/app-config";

export const Route = createFileRoute("/customers/new")({
  head: () => ({ meta: [{ title: pageTitle("Create Customer") }] }),
  component: CustomerCreatePage,
});
