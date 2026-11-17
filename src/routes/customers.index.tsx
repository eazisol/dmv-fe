import { createFileRoute } from "@tanstack/react-router";
import { CustomersListPage } from "@/components/customers/CustomersListPage";
import { pageTitle } from "@/lib/app-config";

export const Route = createFileRoute("/customers/")({
  head: () => ({ meta: [{ title: pageTitle("Customers") }] }),
  component: CustomersListPage,
});
