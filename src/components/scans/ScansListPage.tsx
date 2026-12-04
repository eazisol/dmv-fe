import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, FilePlus2, Loader2, Pencil, ScanLine, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Can, RequirePermission, usePermission } from "@/components/Permission";
import {
  DataTable,
  useDebouncedSearch,
  type DataTableColumn,
  type DataTableRowAction,
} from "@/components/data-table";
import {
  SearchableSelect,
  type SearchableSelectOption,
} from "@/components/form";
import { ManualScanCreateModal } from "@/components/scans/ManualScanCreateModal";
import { ScanBatchProgressPanel } from "@/components/scans/ScanBatchProgressPanel";
import { scanModuleConfig as cfg } from "@/lib/scan-module";
import {
  DOCUMENT_SCAN_TYPE_OPTIONS,
  clearStoredActiveBatchId,
  documentScansService,
  formatScanListReference,
  getDocumentScanDisplayLabel,
  getStoredActiveBatchId,
  isDocumentScanBatchInProgress,
  isDocumentScanBatchTerminal,
  rememberScanDisplayReferences,
  setStoredActiveBatchId,
  type ApiDocumentScanListItem,
} from "@/lib/api/services/document-scans";
import {
  customersService,
  customerDisplayName,
} from "@/lib/api/services/customers";
import { notifyApiError, type ApiError } from "@/lib/api/axios";
import { DROPDOWN_FETCH_SIZE } from "@/lib/dropdown-fetch";
import { formatDateTime } from "@/lib/module-ui";
import { cn } from "@/lib/utils";

const SCAN_FILE_ACCEPT =
  ".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg";

async function fetchCustomerFilterOptions(search: string): Promise<SearchableSelectOption[]> {
  const res = await customersService.list({
    page: 1,
    pageSize: DROPDOWN_FETCH_SIZE,
    search,
  });
  return (res.data?.items ?? []).map((row) => ({
    value: row.id,
    label: `${customerDisplayName(row)} (${row.customerNumber})`,
  }));
}

function ScansDocumentTypeFilter({
  documentType,
  onDocumentTypeChange,
}: {
  documentType: string;
  onDocumentTypeChange: (value: string) => void;
}) {
  return (
    <Select
      value={documentType || "all"}
      onValueChange={(value) => onDocumentTypeChange(value === "all" ? "" : value)}
    >
      <SelectTrigger
        className="h-9 w-full min-w-[14rem] sm:w-72 [&>span]:whitespace-nowrap"
        aria-label="Filter by document type"
      >
        <SelectValue placeholder="All documents" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All documents</SelectItem>
        {DOCUMENT_SCAN_TYPE_OPTIONS.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function ScansCustomerFilter({
  customerId,
  customerLabel,
  onCustomerChange,
}: {
  customerId: string;
  customerLabel: string | null;
  onCustomerChange: (id: string, label: string | null) => void;
}) {
  return (
    <SearchableSelect
      value={customerId}
      onValueChange={(value) => {
        if (!value) onCustomerChange("", null);
      }}
      onSelect={(option) => onCustomerChange(option.value, option.label)}
      queryKey={["customers", "scan-filter"]}
      fetchOptions={fetchCustomerFilterOptions}
      selectedLabel={customerLabel}
      emptyOption={{ value: "", label: "All customers" }}
      placeholder="All customers"
      searchPlaceholder="Search customers…"
      aria-label="Filter by customer"
      className="w-full min-w-[12rem] sm:w-64"
      clearable={Boolean(customerId)}
      clearLabel="All customers"
    />
  );
}

function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "Extracted"
      ? "border-emerald-300/70 bg-emerald-50 text-emerald-900"
      : status === "Failed"
        ? "border-red-300/70 bg-red-50 text-red-900"
        : status === "Manual"
          ? "border-sky-300/70 bg-sky-50 text-sky-900"
          : "border-amber-300/70 bg-amber-50 text-amber-950";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        tone,
      )}
    >
      {status}
    </span>
  );
}

export function ScansListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const completedBatchToastRef = useRef<string | null>(null);
  const canModify = usePermission({ route: cfg.permissionRoute, action: "modify" });
  const canDelete = usePermission({ route: cfg.permissionRoute, action: "delete" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [documentType, setDocumentType] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [customerLabel, setCustomerLabel] = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState<ApiDocumentScanListItem | null>(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [activeBatchId, setActiveBatchId] = useState<string | null>(null);
  const [batchPanelVisible, setBatchPanelVisible] = useState(false);
  const { searchInput, setSearchInput, search, clearSearch } = useDebouncedSearch({
    onPageReset: () => setPage(1),
  });

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: [...cfg.queryKey, { page, pageSize, search, documentType, customerId }],
    queryFn: async () =>
      (
        await documentScansService.list({
          page,
          pageSize,
          search,
          documentType: documentType || undefined,
          customerId: customerId || undefined,
        })
      ).data,
    placeholderData: keepPreviousData,
  });

  const rows = data?.items ?? [];
  const totalCount = data?.totalCount ?? 0;
  const totalPages = data?.totalPages ?? Math.max(1, Math.ceil(totalCount / pageSize) || 1);

  const referenceById = useMemo(() => {
    const map = new Map<string, string>();
    rows.forEach((row, index) => {
      const ordinal = (page - 1) * pageSize + index + 1;
      map.set(row.id, formatScanListReference(ordinal));
    });
    return map;
  }, [rows, page, pageSize]);

  useEffect(() => {
    rememberScanDisplayReferences(
      rows.map((row, index) => ({
        id: row.id,
        ordinal: (page - 1) * pageSize + index + 1,
      })),
    );
  }, [rows, page, pageSize]);

  // Resume in-progress batch after tab reopen (prefer server active, else localStorage).
  useEffect(() => {
    let cancelled = false;

    async function resumeActiveBatch() {
      try {
        const activeRes = await documentScansService.getActiveBatch();
        const active = activeRes.data;
        if (cancelled) return;
        if (active?.batchId && isDocumentScanBatchInProgress(active.status)) {
          setActiveBatchId(active.batchId);
          setStoredActiveBatchId(active.batchId);
          queryClient.setQueryData([...cfg.queryKey, "batch", active.batchId], active);
          setBatchPanelVisible(true);
          completedBatchToastRef.current = null;
          return;
        }
      } catch {
        /* active endpoint optional; fall through to stored id */
      }

      const storedId = getStoredActiveBatchId();
      if (!storedId || cancelled) return;

      try {
        const storedRes = await documentScansService.getBatch(storedId);
        if (cancelled) return;
        const batch = storedRes.data;
        if (batch?.batchId && isDocumentScanBatchInProgress(batch.status)) {
          setActiveBatchId(batch.batchId);
          queryClient.setQueryData([...cfg.queryKey, "batch", batch.batchId], batch);
          setBatchPanelVisible(true);
          completedBatchToastRef.current = null;
          return;
        }
        clearStoredActiveBatchId();
        if (batch?.batchId && isDocumentScanBatchTerminal(batch.status)) {
          // Show last result without re-toasting / re-invalidating.
          completedBatchToastRef.current = batch.batchId;
          setActiveBatchId(batch.batchId);
          queryClient.setQueryData([...cfg.queryKey, "batch", batch.batchId], batch);
          setBatchPanelVisible(true);
        }
      } catch {
        clearStoredActiveBatchId();
      }
    }

    void resumeActiveBatch();
    return () => {
      cancelled = true;
    };
  }, [queryClient]);

  const { data: batchProgress } = useQuery({
    queryKey: [...cfg.queryKey, "batch", activeBatchId],
    queryFn: async () => {
      if (!activeBatchId) return null;
      return (await documentScansService.getBatch(activeBatchId)).data;
    },
    enabled: Boolean(activeBatchId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return isDocumentScanBatchInProgress(status) ? 2000 : false;
    },
  });

  const batchBusy = isDocumentScanBatchInProgress(batchProgress?.status);

  useEffect(() => {
    if (!batchProgress || !activeBatchId) return;
    if (!isDocumentScanBatchTerminal(batchProgress.status)) return;
    if (completedBatchToastRef.current === activeBatchId) return;

    completedBatchToastRef.current = activeBatchId;
    clearStoredActiveBatchId();

    const succeeded = batchProgress.successCount ?? 0;
    const failed = batchProgress.failedCount ?? 0;
    if (batchProgress.status === "Failed") {
      toast.error(
        failed > 0
          ? `Batch failed: ${failed} file${failed === 1 ? "" : "s"} failed`
          : "Batch failed",
      );
    } else if (failed > 0) {
      toast.message(`${succeeded} succeeded, ${failed} failed`);
    } else {
      toast.success(
        succeeded === 1
          ? "1 file scanned successfully"
          : `${succeeded} files scanned successfully`,
      );
    }

    void queryClient.invalidateQueries({ queryKey: cfg.queryKey });
  }, [activeBatchId, batchProgress, queryClient]);

  const batchMutation = useMutation({
    mutationFn: (files: File[]) => documentScansService.createBatch(files),
    onSuccess: (res) => {
      const batch = res.data;
      if (!batch?.batchId) {
        toast.error("Batch upload did not return a batch id");
        return;
      }
      completedBatchToastRef.current = null;
      setActiveBatchId(batch.batchId);
      setStoredActiveBatchId(batch.batchId);
      setBatchPanelVisible(true);
      queryClient.setQueryData([...cfg.queryKey, "batch", batch.batchId], batch);
      if (isDocumentScanBatchTerminal(batch.status)) {
        // Completion effect handles toast + list refresh.
        return;
      }
      toast.message(res.message || `Uploading ${batch.totalFiles} file(s)…`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => documentScansService.remove(id),
    onSuccess: (res) => {
      toast.success(res.message || `${cfg.labels.entityTitle} deleted`);
      setConfirmDel(null);
      queryClient.invalidateQueries({ queryKey: cfg.queryKey });
    },
  });

  const uploadBusy = batchMutation.isPending || batchBusy;

  function openManualCreate() {
    setManualOpen(true);
  }

  function dismissBatchPanel() {
    setBatchPanelVisible(false);
    if (!batchBusy) {
      setActiveBatchId(null);
      clearStoredActiveBatchId();
    }
  }

  async function handleFilesSelected(fileList: FileList | null) {
    const files = fileList ? Array.from(fileList) : [];
    if (!files.length) return;

    if (uploadBusy) {
      toast.message("A scan batch is already in progress. Wait for it to finish.");
      return;
    }

    try {
      await batchMutation.mutateAsync(files);
    } catch (err) {
      notifyApiError(err, "Failed to start scan batch");
    }
  }

  const columns = useMemo<DataTableColumn<ApiDocumentScanListItem>[]>(
    () => [
      {
        id: "form",
        header: "Reference",
        width: "8.5rem",
        accessor: (row) => referenceById.get(row.id) ?? "SCN",
        cell: (row) => (
          <span className="inline-flex items-center rounded-md border border-border/70 bg-muted/40 px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wide text-foreground">
            {referenceById.get(row.id) ?? "SCN"}
          </span>
        ),
      },
      {
        id: "type",
        header: "Document",
        truncate: true,
        width: "22%",
        accessor: (row) =>
          getDocumentScanDisplayLabel(row.documentType, row.documentTypeLabel),
        cell: (row) => (
          <Link
            to="/scans/$id"
            params={{ id: row.id }}
            className="font-medium text-foreground underline-offset-2 hover:underline"
          >
            {getDocumentScanDisplayLabel(row.documentType, row.documentTypeLabel)}
          </Link>
        ),
      },
      {
        id: "customer",
        header: "Customer",
        truncate: true,
        width: "14%",
        cell: (row) =>
          row.customerId ? (
            <Link
              to="/customers/$id"
              params={{ id: row.customerId }}
              className="underline-offset-2 hover:underline"
            >
              {row.customerName || row.customerNumber || "Customer"}
            </Link>
          ) : (
            row.buyerName || "—"
          ),
      },
      {
        id: "vin",
        header: "VIN",
        truncate: true,
        width: "13%",
        cell: (row) =>
          row.vin ? <span className="font-mono text-xs">{row.vin}</span> : "—",
      },
      {
        id: "vehicle",
        header: "Vehicle",
        truncate: true,
        width: "11%",
        cell: (row) => [row.modelYear, row.make].filter(Boolean).join(" ") || "—",
      },
      {
        id: "status",
        header: "Status",
        width: "7.5rem",
        cell: (row) => <StatusBadge status={row.status} />,
      },
      {
        id: "scanned",
        header: "Scanned",
        truncate: true,
        width: "11%",
        cell: (row) => formatDateTime(row.createdDate),
      },
    ],
    [referenceById],
  );

  const rowActions = useMemo<DataTableRowAction<ApiDocumentScanListItem>[]>(
    () => [
      {
        id: "view",
        label: "View",
        icon: <Eye className="h-4 w-4" />,
        onClick: (row) => navigate({ to: "/scans/$id", params: { id: row.id } }),
      },
      {
        id: "edit",
        label: "Edit",
        icon: <Pencil className="h-4 w-4" />,
        hidden: () => !canModify,
        onClick: (row) =>
          navigate({
            to: "/scans/$id",
            params: { id: row.id },
            search: { mode: "edit" },
          }),
      },
      {
        id: "delete",
        label: "Delete",
        icon: <Trash2 className="h-4 w-4" />,
        danger: true,
        hidden: () => !canDelete,
        onClick: (row) => setConfirmDel(row),
      },
    ],
    [canDelete, canModify, navigate],
  );

  const hasActiveFilters = Boolean(search) || Boolean(documentType) || Boolean(customerId);

  function clearFilters() {
    clearSearch();
    setDocumentType("");
    setCustomerId("");
    setCustomerLabel(null);
    setPage(1);
  }

  return (
    <RequirePermission route={cfg.permissionRoute} action="read">
      <div>
        <PageHeader
          title={cfg.labels.moduleTitle}
          actions={
            <Can route={cfg.permissionRoute} action="modify">
              <>
                <input
                  ref={fileRef}
                  type="file"
                  multiple
                  accept={SCAN_FILE_ACCEPT}
                  className="hidden"
                  onChange={async (event) => {
                    const files = event.target.files;
                    event.target.value = "";
                    await handleFilesSelected(files);
                  }}
                />
                <Button
                  size="sm"
                  variant="outline"
                  disabled={batchMutation.isPending}
                  onClick={openManualCreate}
                >
                  <FilePlus2 className="h-4 w-4" />
                  {cfg.labels.createManualButton}
                </Button>
                <Button
                  size="sm"
                  disabled={uploadBusy}
                  onClick={() => {
                    if (batchBusy) {
                      toast.message(
                        "A scan batch is already in progress. Wait for it to finish.",
                      );
                      return;
                    }
                    fileRef.current?.click();
                  }}
                >
                  {uploadBusy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ScanLine className="h-4 w-4" />
                  )}
                  {uploadBusy ? "Scanning…" : cfg.labels.addButton}
                </Button>
              </>
            </Can>
          }
        />

        {batchPanelVisible && batchProgress ? (
          <ScanBatchProgressPanel
            batch={batchProgress}
            onDismiss={dismissBatchPanel}
          />
        ) : null}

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
          filters={
            <>
              <ScansDocumentTypeFilter
                documentType={documentType}
                onDocumentTypeChange={(value) => {
                  setDocumentType(value);
                  setPage(1);
                }}
              />
              <ScansCustomerFilter
                customerId={customerId}
                customerLabel={customerLabel}
                onCustomerChange={(id, label) => {
                  setCustomerId(id);
                  setCustomerLabel(label);
                  setPage(1);
                }}
              />
            </>
          }
          emptyState={{
            title: cfg.labels.emptyTitle,
            description: hasActiveFilters
              ? "No scans match your search or filters."
              : canModify
                ? "Scan a form PDF/image, or create one manually and fill fields yourself."
                : "No scans match your filters.",
            action: hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : canModify ? (
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={batchMutation.isPending}
                  onClick={openManualCreate}
                >
                  <FilePlus2 className="h-4 w-4" />
                  {cfg.labels.createManualButton}
                </Button>
                <Button
                  size="sm"
                  disabled={uploadBusy}
                  onClick={() => {
                    if (batchBusy) {
                      toast.message(
                        "A scan batch is already in progress. Wait for it to finish.",
                      );
                      return;
                    }
                    fileRef.current?.click();
                  }}
                >
                  <ScanLine className="h-4 w-4" />
                  {cfg.labels.addButton}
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

        <ManualScanCreateModal
          open={manualOpen}
          onClose={() => setManualOpen(false)}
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
              <h3 className="font-display text-lg font-semibold">Delete scan?</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Soft-delete scan{" "}
                <span className="font-medium text-foreground">
                  {confirmDel.buyerName || confirmDel.originalFileName}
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
                  Delete
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </RequirePermission>
  );
}
