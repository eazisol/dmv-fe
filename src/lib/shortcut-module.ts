/** Shortcuts module paths, permissions, and copy. */
export const shortcutModuleConfig = {
  permissionRoute: "/shortcuts",
  listPath: "/shortcuts",
  newPath: "/shortcuts/new",
  detailPath: "/shortcuts/$id",
  queryKey: ["shortcuts"] as const,
  labels: {
    moduleTitle: "Shortcuts",
    entity: "shortcut",
    entityTitle: "Shortcut",
    addTitle: "Register New Shortcut",
    editTitle: "Edit Shortcut",
    viewTitle: "Shortcut",
    createButton: "Create shortcut",
    editButton: "Edit shortcut",
    addButton: "Register New Shortcut",
    importButton: "Import PDF",
    backLabel: "Back to shortcuts",
    emptyTitle: "No shortcuts yet",
    itemLabel: "shortcuts",
    searchPlaceholder: "Look for code, name, city, zip…",
    loadingList: "Loading shortcuts…",
    loadingDetail: "Loading shortcut…",
    deleteConfirm: "This soft-deletes the shortcut from the list.",
    deleteButton: "Delete",
  },
} as const;

export type ShortcutModuleConfig = typeof shortcutModuleConfig;
