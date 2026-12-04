/** ELT module paths, permissions, and copy. */
export const eltModuleConfig = {
  permissionRoute: "/elts",
  /** List lives under Settings → Manage Form (ELT tab). */
  listPath: "/manage-forms",
  listSearch: { tab: "elt" } as const,
  newPath: "/elts/new",
  detailPath: "/elts/$id",
  queryKey: ["elts"] as const,
  labels: {
    moduleTitle: "ELT",
    entity: "ELT number",
    entityTitle: "ELT",
    addTitle: "Add ELT",
    editTitle: "Edit ELT",
    viewTitle: "ELT",
    createButton: "Create ELT",
    editButton: "Edit ELT",
    addButton: "Add ELT",
    importButton: "Import PDF",
    importCsvButton: "Import CSV",
    backLabel: "Back to ELT",
    emptyTitle: "No ELT numbers yet",
    itemLabel: "ELT numbers",
    searchPlaceholder: "Look for code, name, city, zip…",
    loadingList: "Loading ELT numbers…",
    loadingDetail: "Loading ELT number…",
    deleteConfirm: "This soft-deletes the ELT number from the list.",
    deleteButton: "Delete",
  },
} as const;

export type EltModuleConfig = typeof eltModuleConfig;
