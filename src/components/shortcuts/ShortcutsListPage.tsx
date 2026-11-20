import { Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Eye,
  FileUp,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Can, RequirePermission, usePermission } from "@/components/Permission";
import {
  DataTable,
  useDebouncedSearch,
  type DataTableColumn,
  type DataTableRowAction,
} from "@/components/data-table";
import { ActiveStatusBadge } from "@/components/StatusBadge";
import { shortcutModuleConfig as cfg } from "@/lib/shortcut-module";
import {
  shortcutsService,
  type ApiShortcutListItem,
} from "@/lib/api/services/shortcuts";
import { notifyApiError, type ApiError } from "@/lib/api/axios";
import { cn } from "@/lib/utils";

export function ShortcutsListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const canModify = usePermission({ route: cfg.permissionRoute, action: "modify" });
  const canDelete = usePermission({ route: cfg.permissionRoute, action: "delete" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [confirmDel, setConfirmDel] = useState<ApiShortcutListItem | null>(null);
  const { searchInput, setSearchInput, search, clearSearch } = useDebouncedSearch({
    onPageReset: () => setPage(1),
  });

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: [...cfg.queryKey, { page, pageSize, search }],
    queryFn: async () => (await shortcutsService.list({ page, pageSize, search })).data,
    placeholderData: keepPreviousData,
  });

  const rows = data?.items ?? [];
  const totalCount = data?.totalCount ?? 0;
  const totalPages = data?.totalPages ?? Math.max(1, Math.ceil(totalCount / pageSize) || 1);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => shortcutsService.remove(id),
    onSuccess: (res) => {
      toast.success(res.message || `${cfg.labels.entityTitle} deleted`);
      setConfirmDel(null);
      queryClient.invalidateQueries({ queryKey: cfg.queryKey });
    },
  });

  const favoriteMutation = useMutation({
    mutationFn: async (row: ApiShortcutListItem) =>
      shortcutsService.update(row.id, {
        code: row.code,
        name: row.name,
        street: row.street,
        city: row.city,
        state: row.state,
        zip: row.zip,
        type: row.type,
        isFavorite: !row.isFavorite,
        isActive: row.isActive,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cfg.queryKey });
    },
  });

  const importMutation = useMutation({
    mutationFn: (file: File) => shortcutsService.importPdf(file),
    onSuccess: (res) => {
      const result = res.data;
      toast.success(
        res.message ||
          `Import complete: ${result?.created ?? 0} created, ${result?.updated ?? 0} updated`,
      );
      if (result?.errors?.length) {
        toast.message("Some rows had issues", {
          description: result.errors.slice(0, 3).join(" · "),
        });
      }
      queryClient.invalidateQueries({ queryKey: cfg.queryKey });
    },
  });

  const columns = useMemo<DataTableColumn<ApiShortcutListItem>[]>(
    () => [
      {
        id: "code",
        header: "Code",
        truncate: true,
        width: "7rem",
        cell: (row) => (
          <Link
            to="/shortcuts/$id"
            params={{ id: row.id }}
            className="font-mono text-xs font-medium text-foreground underline-offset-2 hover:underline"
          >
            {row.code}
          </Link>
        ),
      },
      {
        id: "favorite",
        header: "",
        width: "2.5rem",
        cell: (row) => (
          <button
            type="button"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md hover:bg-muted disabled:opacity-50"
            disabled={!canModify || favoriteMutation.isPending}
            aria-label={row.isFavorite ? "Unmark favorite" : "Mark favorite"}
            onClick={(event) => {
              event.stopPropagation();
              if (!canModify) return;
              favoriteMutation.mutate(row, {
                onError: (err) => notifyApiError(err, "Failed to update favorite"),
              });
            }}
          >
            <Star
              className={cn(
                "h-4 w-4",
                row.isFavorite
                  ? "fill-amber-400 text-amber-500"
                  : "text-muted-foreground",
              )}
            />
          </button>
        ),
      },
      {
        id: "name",
        header: "Name",
        truncate: true,
        width: "22%",
        cell: (row) => row.name || "—",
      },
      {
        id: "street",
        header: "Street",
        truncate: true,
        width: "18%",
        cell: (row) => row.street || "—",
      },
      {
        id: "city",
        header: "City",
        truncate: true,
        width: "12%",
        cell: (row) => row.city || "—",
      },
      {
        id: "state",
        header: "State",
        truncate: true,
        width: "10%",
        cell: (row) => row.state || "—",
      },
      {
        id: "zip",
        header: "ZIP",
        truncate: true,
        width: "6rem",
        cell: (row) =>
          row.zip ? <span className="font-mono text-xs">{row.zip}</span> : "—",
      },
      {
        id: "type",
        header: "Type",
        truncate: true,
        width: "10%",
        cell: (row) => row.type || "—",
      },
      {
        id: "status",
        header: "Status",
        width: "7rem",
        cell: (row) => <ActiveStatusBadge isActive={row.isActive} />,
      },
    ],
    [canModify, favoriteMutation],
  );

  const rowActions = useMemo<DataTableRowAction<ApiShortcutListItem>[]>(
    () => [
      {
        id: "view",
        label: "View",
        icon: <Eye className="h-4 w-4" />,
        onClick: (row) => navigate({ to: "/shortcuts/$id", params: { id: row.id } }),
      },
      {
        id: "edit",
        label: "Edit",
        icon: <Pencil className="h-4 w-4" />,
        hidden: () => !canModify,
        onClick: (row) =>
          navigate({
            to: "/shortcuts/$id",
            params: { id: row.id },
            search: { mode: "edit" },
          }),
      },
      {
        id: "delete",
        label: "Remove",
        icon: <Trash2 className="h-4 w-4" />,
        danger: true,
        hidden: () => !canDelete,
        onClick: (row) => setConfirmDel(row),
      },
    ],
    [canDelete, canModify, navigate],
  );

  const hasActiveFilters = Boolean(search);

  return (
    <RequirePermission route={cfg.permissionRoute} action="read">
      <div>
        <PageHeader
          title={cfg.labels.moduleTitle}
          actions={
            <Can route={cfg.permissionRoute} action="modify">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (!file) return;
                    try {
                      toast.message("Importing PDF…", {
                        description: "OCR can take a few minutes for large files.",
                      });
                      await importMutation.mutateAsync(file);
                    } catch (err) {
                      notifyApiError(err, "Failed to import PDF");
                    }
                  }}
                />
                <Button
                  size="sm"
                  variant="outline"
                  disabled={importMutation.isPending}
                  onClick={() => fileRef.current?.click()}
                >
                  {importMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <FileUp className="h-4 w-4" />
                  )}
                  {importMutation.isPending ? "Importing…" : cfg.labels.importButton}
                </Button>
                <Button size="sm" asChild>
                  <Link to={cfg.newPath}>
                    <Plus className="h-4 w-4" />
                    {cfg.labels.addButton}
                  </Link>
                </Button>
              </div>
            </Can>
          }
        />

        <DataTable
          columns={columns}
          rows={rows}
          getRowId={(row) => row.id}
          loading={isLoading}
          fetching={isFetching}
          loadingText={cfg.labels.loadingList}
          error={
            isError
              ? {
                  title: `Unable to load ${cfg.labels.itemLabel}`,
                  message: (error as unknown as ApiError)?.message || "Please try again.",
                  onRetry: () => {
                    void refetch();
                  },
                }
              : null
          }
          search={{
            value: searchInput,
            onChange: setSearchInput,
            placeholder: cfg.labels.searchPlaceholder,
            "aria-label": `Search ${cfg.labels.itemLabel}`,
          }}
          emptyState={{
            title: cfg.labels.emptyTitle,
            description: canModify
              ? "Register a shortcut or import from a PDF export."
              : "No shortcuts match your filters.",
            action: hasActiveFilters ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  clearSearch();
                  setPage(1);
                }}
              >
                Clear search
              </Button>
            ) : canModify ? (
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={importMutation.isPending}
                  onClick={() => fileRef.current?.click()}
                >
                  <FileUp className="h-4 w-4" />
                  {cfg.labels.importButton}
                </Button>
                <Button size="sm" asChild>
                  <Link to={cfg.newPath}>
                    <Plus className="h-4 w-4" />
                    {cfg.labels.addButton}
                  </Link>
                </Button>
              </div>
            ) : undefined,
          }}
          rowActions={rowActions}
          pagination={{
            page,
            pageSize,
            totalCount,
            totalPages,
            onPageChange: setPage,
            onPageSizeChange: (size) => {
              setPageSize(size);
              setPage(1);
            },
            itemLabel: cfg.labels.itemLabel,
            disabled: isFetching,
            controlsAlign: "center",
          }}
        />

        {confirmDel ? (
          <div
            className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
            onClick={() => setConfirmDel(null)}
          >
            <div
              className="w-full max-w-md rounded-lg border bg-card p-6"
              onClick={(event) => event.stopPropagation()}
            >
              <h3 className="font-display text-lg font-semibold">Remove shortcut?</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Soft-delete{" "}
                <span className="font-medium text-foreground">
                  {confirmDel.code} — {confirmDel.name}
                </span>
                . {cfg.labels.deleteConfirm}
              </p>
              <div className="mt-6 flex justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmDel(null)}
                  disabled={deleteMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={deleteMutation.isPending}
                  onClick={async () => {
                    try {
                      await deleteMutation.mutateAsync(confirmDel.id);
                    } catch (err) {
                      notifyApiError(err, `Failed to delete ${cfg.labels.entity}`);
                    }
                  }}
                >
                  {deleteMutation.isPending ? (
                    <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                  ) : null}
                  Remove
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </RequirePermission>
  );
}
