import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MANAGE_FORM_TAB_ACTIONS_ID } from "@/components/manage-forms/ManageFormsPage";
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
import { AppTooltip } from "@/components/AppTooltip";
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
import { eltModuleConfig as cfg } from "@/lib/elt-module";
import { eltsService, type ApiEltListItem } from "@/lib/api/services/elts";
import { notifyApiError, type ApiError } from "@/lib/api/axios";
import { cn } from "@/lib/utils";

type EltsListPageProps = {
  /** When true, omit PageHeader (parent supplies title, e.g. Manage Form tabs). */
  embedded?: boolean;
};

const LOOKUP_ROW_HOVER =
  "hover:bg-white hover:text-neutral-950 [&_a]:hover:text-neutral-950";
const LOOKUP_TOOLTIP =
  "!bg-white !text-neutral-950 border border-border shadow-md";
const LOOKUP_ACTION_HOVER =
  "text-neutral-950 hover:bg-white hover:text-neutral-950";

export function EltsListPage({ embedded = false }: EltsListPageProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const pdfFileRef = useRef<HTMLInputElement>(null);
  const csvFileRef = useRef<HTMLInputElement>(null);
  const canModify = usePermission({ route: cfg.permissionRoute, action: "modify" });
  const canDelete = usePermission({ route: cfg.permissionRoute, action: "delete" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [confirmDel, setConfirmDel] = useState<ApiEltListItem | null>(null);
  const { searchInput, setSearchInput, search, clearSearch } = useDebouncedSearch({
    onPageReset: () => setPage(1),
  });

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: [...cfg.queryKey, { page, pageSize, search }],
    queryFn: async () => (await eltsService.list({ page, pageSize, search })).data,
    placeholderData: keepPreviousData,
  });

  const rows = useMemo(() => {
    const items = data?.items ?? [];
    return [...items].sort((a, b) => Number(b.isFavorite) - Number(a.isFavorite));
  }, [data?.items]);
  const totalCount = data?.totalCount ?? 0;
  const totalPages = data?.totalPages ?? Math.max(1, Math.ceil(totalCount / pageSize) || 1);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => eltsService.remove(id),
    onSuccess: (res) => {
      toast.success(res.message || `${cfg.labels.entityTitle} deleted`);
      setConfirmDel(null);
      queryClient.invalidateQueries({ queryKey: cfg.queryKey });
    },
  });

  const favoriteMutation = useMutation({
    mutationFn: async (row: ApiEltListItem) =>
      eltsService.update(row.id, {
        code: row.code,
        name: row.name,
        street: row.street,
        city: row.city,
        state: row.state,
        zip: row.zip,
        isFavorite: !row.isFavorite,
        isActive: row.isActive,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cfg.queryKey });
    },
  });

  const onImportSuccess = (res: Awaited<ReturnType<typeof eltsService.importPdf>>) => {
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
  };

  const importPdfMutation = useMutation({
    mutationFn: (file: File) => eltsService.importPdf(file),
    onSuccess: onImportSuccess,
  });

  const importCsvMutation = useMutation({
    mutationFn: (file: File) => eltsService.importCsv(file),
    onSuccess: onImportSuccess,
  });

  const isImporting = importPdfMutation.isPending || importCsvMutation.isPending;

  const columns = useMemo<DataTableColumn<ApiEltListItem>[]>(
    () => [
      {
        id: "name",
        header: "Lienholder Name",
        truncate: false,
        width: "22%",
        cell: (row) => (
          <div className="flex min-w-0 items-center gap-1.5">
            <button
              type="button"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-neutral-950 hover:bg-white hover:text-neutral-950 disabled:opacity-50"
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
            <AppTooltip
              content={row.name || undefined}
              asChild
              align="start"
              disabled={!row.name}
              contentClassName={LOOKUP_TOOLTIP}
            >
              <Link
                to="/elts/$id"
                params={{ id: row.id }}
                className="min-w-0 truncate font-medium text-neutral-950 underline-offset-2 hover:bg-white hover:text-neutral-950 hover:underline"
              >
                {row.name || "—"}
              </Link>
            </AppTooltip>
          </div>
        ),
      },
      {
        id: "street",
        header: "Lienholder Address",
        truncate: true,
        width: "22%",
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
        width: "5rem",
        cell: (row) => row.state || "—",
      },
      {
        id: "zip",
        header: "Zip",
        truncate: true,
        width: "6rem",
        cell: (row) =>
          row.zip ? <span className="font-mono text-xs">{row.zip}</span> : "—",
      },
      {
        id: "code",
        header: "ELT ID",
        truncate: true,
        width: "7rem",
        cell: (row) => (
          <span className="font-mono text-xs font-medium">{row.code || "—"}</span>
        ),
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

  const rowActions = useMemo<DataTableRowAction<ApiEltListItem>[]>(
    () => [
      {
        id: "view",
        label: "View",
        icon: <Eye className="h-4 w-4" />,
        className: LOOKUP_ACTION_HOVER,
        onClick: (row) => navigate({ to: "/elts/$id", params: { id: row.id } }),
      },
      {
        id: "edit",
        label: "Edit",
        icon: <Pencil className="h-4 w-4" />,
        className: LOOKUP_ACTION_HOVER,
        hidden: () => !canModify,
        onClick: (row) =>
          navigate({
            to: "/elts/$id",
            params: { id: row.id },
            search: { mode: "edit" },
          }),
      },
      {
        id: "delete",
        label: "Remove",
        icon: <Trash2 className="h-4 w-4" />,
        className: LOOKUP_ACTION_HOVER,
        danger: true,
        hidden: () => !canDelete,
        onClick: (row) => setConfirmDel(row),
      },
    ],
    [canDelete, canModify, navigate],
  );

  const hasActiveFilters = Boolean(search);

  const modifyActions = (
    <Can route={cfg.permissionRoute} action="modify">
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={pdfFileRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            try {
              toast.message("Importing ELT PDF…", {
                description: "OCR can take a few minutes for large files.",
              });
              await importPdfMutation.mutateAsync(file);
            } catch (err) {
              notifyApiError(err, "Failed to import PDF");
            }
          }}
        />
        <input
          ref={csvFileRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            try {
              toast.message("Importing ELT CSV…");
              await importCsvMutation.mutateAsync(file);
            } catch (err) {
              notifyApiError(err, "Failed to import CSV");
            }
          }}
        />
        <Button
          size="sm"
          variant="outline"
          disabled={isImporting}
          onClick={() => pdfFileRef.current?.click()}
        >
          {importPdfMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FileUp className="h-4 w-4" />
          )}
          {importPdfMutation.isPending ? "Importing…" : cfg.labels.importButton}
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={isImporting}
          onClick={() => csvFileRef.current?.click()}
        >
          {importCsvMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FileUp className="h-4 w-4" />
          )}
          {importCsvMutation.isPending ? "Importing…" : cfg.labels.importCsvButton}
        </Button>
        <Button size="sm" asChild>
          <Link to={cfg.newPath}>
            <Plus className="h-4 w-4" />
            {cfg.labels.addButton}
          </Link>
        </Button>
      </div>
    </Can>
  );

  const [tabActionsHost, setTabActionsHost] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (!embedded) {
      setTabActionsHost(null);
      return;
    }
    setTabActionsHost(document.getElementById(MANAGE_FORM_TAB_ACTIONS_ID));
  }, [embedded]);

  const listBody = (
      <div>
        {embedded
          ? tabActionsHost
            ? createPortal(modifyActions, tabActionsHost)
            : null
          : (
          <PageHeader title={cfg.labels.moduleTitle} actions={modifyActions} />
        )}

        <DataTable
          columns={columns}
          rows={rows}
          getRowId={(row) => row.id}
          loading={isLoading}
          fetching={isFetching}
          loadingText={cfg.labels.loadingList}
          rowClassName={LOOKUP_ROW_HOVER}
          cellTooltipClassName={LOOKUP_TOOLTIP}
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
              ? "Add an ELT number you use, or import a PDF or CSV list."
              : "No ELT numbers match your filters.",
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
                  disabled={isImporting}
                  onClick={() => pdfFileRef.current?.click()}
                >
                  <FileUp className="h-4 w-4" />
                  {cfg.labels.importButton}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isImporting}
                  onClick={() => csvFileRef.current?.click()}
                >
                  <FileUp className="h-4 w-4" />
                  {cfg.labels.importCsvButton}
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
              className="w-full max-w-md min-w-0 overflow-hidden rounded-lg border bg-card p-6"
              onClick={(event) => event.stopPropagation()}
            >
              <h3 className="font-display text-lg font-semibold">Remove ELT?</h3>
              <p className="mt-2 break-words text-sm text-muted-foreground">
                Soft-delete{" "}
                <span className="font-medium text-foreground [overflow-wrap:anywhere]">
                  {confirmDel.code} — {confirmDel.name}
                </span>
                . {cfg.labels.deleteConfirm}
              </p>
              <div className="mt-6 flex flex-wrap justify-end gap-2">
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
  );

  if (embedded) {
    return listBody;
  }

  return (
    <RequirePermission route={cfg.permissionRoute} action="read">
      {listBody}
    </RequirePermission>
  );
}
