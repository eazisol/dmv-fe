/** Customers module paths, permissions, and copy. */
export const customerModuleConfig = {
  permissionRoute: "/customers",
  listPath: "/customers",
  newPath: "/customers/new",
  detailPath: "/customers/$id",
  queryKey: ["customers"] as const,
  labels: {
    moduleTitle: "Customers",
    entity: "customer",
    entityTitle: "Customer",
    addTitle: "Create Customer",
    editTitle: "Edit Customer",
    viewTitle: "Customer",
    createButton: "Create customer",
    editButton: "Edit customer",
    addButton: "Add Customer",
    backLabel: "Back to customers",
    emptyTitle: "No customers yet",
    itemLabel: "customers",
    searchPlaceholder: "Search by name, number, email, phone…",
    loadingList: "Loading customers…",
    loadingDetail: "Loading customer…",
    deleteConfirm: "This soft-deletes the customer from the list.",
    deleteButton: "Delete",
  },
} as const;

export type CustomerModuleConfig = typeof customerModuleConfig;
