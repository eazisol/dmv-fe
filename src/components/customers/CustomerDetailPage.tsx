import { Link, useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  CalendarDays,
  Eye,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ScanLine,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { FormPageCard } from "@/components/FormPageCard";
import { Button } from "@/components/ui/button";
import { Form, SubmitButton, SwitchField } from "@/components/form";
import { Can, RequirePermission, usePermission } from "@/components/Permission";
import {
  DataTable,
  type DataTableColumn,
  type DataTableRowAction,
} from "@/components/data-table";
import { ActiveStatusBadge } from "@/components/StatusBadge";
import { CustomerFormFields } from "@/components/customers/CustomerFormFields";
import {
  customersService,
  customerDisplayName,
} from "@/lib/api/services/customers";
import {
  documentScansService,
  type ApiDocumentScanListItem,
} from "@/lib/api/services/document-scans";
import { notifyApiError, type ApiError } from "@/lib/api/axios";
import { customerModuleConfig as cfg } from "@/lib/customer-module";
import { scanModuleConfig } from "@/lib/scan-module";
import {
  customerFormSchema,
  customerToFormValues,
  emptyCustomerFormValues,
  toUpdateCustomerPayload,
  type CustomerFormValues,
} from "@/lib/customer-form";
import { formatDateTime } from "@/lib/module-ui";
import { cn } from "@/lib/utils";

function dash(value: string | null | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : "—";
}

function customerInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "?";
}

function MetaChip({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0 rounded-lg border border-border/70 bg-muted/20 px-3 py-2.5">
      <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </div>
      <div
        className={cn(
          "mt-1 break-words text-sm font-semibold text-foreground",
          mono && "font-mono text-xs font-medium",
        )}
      >
        {value}
      </div>
    </div>
  );
}

function DetailLine({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-2 text-sm text-muted-foreground">
      <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center text-muted-foreground/80">
        {icon}
      </span>
      <span className="min-w-0 break-words">{children}</span>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "Extracted"
      ? "border-emerald-300/70 bg-emerald-50 text-emerald-900"
      : status === "Failed"
        ? "border-red-300/70 bg-red-50 text-red-900"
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

export function CustomerDetailPage() {
  const { id } = useParams({ from: "/customers/$id" });
  const search = useSearch({ from: "/customers/$id" });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const canModify = usePermission({ route: cfg.permissionRoute, action: "modify" });
  const canScanModify = usePermission({
    route: scanModuleConfig.permissionRoute,
    action: "modify",
  });
  const canScanRead = usePermission({
    route: scanModuleConfig.permissionRoute,
    action: "read",
  });
  const canScanDelete = usePermission({
    route: scanModuleConfig.permissionRoute,
    action: "delete",
  });
  const isEditing = search.mode === "edit" && canModify;
  const [confirmDel, setConfirmDel] = useState(false);
  const [confirmScanDel, setConfirmScanDel] = useState<ApiDocumentScanListItem | null>(null);
  const [scanPage, setScanPage] = useState(1);
  const [scanPageSize, setScanPageSize] = useState(10);

  const customerQuery = useQuery({
    queryKey: [...cfg.queryKey, id],
    queryFn: async () => (await customersService.getById(id)).data,
    enabled: Boolean(id),
  });
  const customer = customerQuery.data;

  const defaults = useMemo<CustomerFormValues>(
    () => (customer ? customerToFormValues(customer) : emptyCustomerFormValues),
    [customer],
  );

  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: defaults,
  });

  useEffect(() => {
    if (!customer) return;
    form.reset(defaults);
  }, [customer, defaults, form]);

  const scansQuery = useQuery({
    queryKey: [...scanModuleConfig.queryKey, { customerId: id, page: scanPage, pageSize: scanPageSize }],
    queryFn: async () =>
      (
        await documentScansService.list({
          page: scanPage,
          pageSize: scanPageSize,
          customerId: id,
        })
      ).data,
    enabled: Boolean(id) && canScanRead && !isEditing,
    placeholderData: keepPreviousData,
  });

  const updateMutation = useMutation({
    mutationFn: (values: CustomerFormValues) =>
      customersService.update(id, toUpdateCustomerPayload(values)),
    onSuccess: (res) => {
      toast.success(res.message || `${cfg.labels.entityTitle} updated`);
      queryClient.setQueryData([...cfg.queryKey, id], res.data);
      queryClient.invalidateQueries({ queryKey: cfg.queryKey });
      navigate({ to: "/customers/$id", params: { id }, search: {}, replace: true });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => customersService.remove(id),
    onSuccess: (res) => {
      toast.success(res.message || `${cfg.labels.entityTitle} deleted`);
      queryClient.invalidateQueries({ queryKey: cfg.queryKey });
      navigate({ to: "/customers" });
    },
  });

  const scanMutation = useMutation({
    mutationFn: (file: File) => documentScansService.scan(file, id),
    onSuccess: (res) => {
      toast.success(res.message || "Document scanned");
      queryClient.invalidateQueries({ queryKey: scanModuleConfig.queryKey });
      const scanId = res.data?.id;
      if (scanId) {
        navigate({ to: "/scans/$id", params: { id: scanId } });
      }
    },
  });

  const deleteScanMutation = useMutation({
    mutationFn: (scanId: string) => documentScansService.remove(scanId),
    onSuccess: (res) => {
      toast.success(res.message || "Scan deleted");
      setConfirmScanDel(null);
      queryClient.invalidateQueries({ queryKey: scanModuleConfig.queryKey });
    },
  });

  const scanRows = scansQuery.data?.items ?? [];
  const scanTotalCount = scansQuery.data?.totalCount ?? 0;
  const scanTotalPages =
    scansQuery.data?.totalPages ?? Math.max(1, Math.ceil(scanTotalCount / scanPageSize) || 1);

  const scanColumns = useMemo<DataTableColumn<ApiDocumentScanListItem>[]>(
    () => [
      {
        id: "type",
        header: "Document",
        truncate: true,
        width: "30%",
        cell: (row) => (
          <Link
            to="/scans/$id"
            params={{ id: row.id }}
            className="font-medium text-foreground underline-offset-2 hover:underline"
          >
            {row.documentTypeLabel}
          </Link>
        ),
      },
      {
        id: "vin",
        header: "VIN",
        truncate: true,
        width: "16%",
        cell: (row) =>
          row.vin ? <span className="font-mono text-xs">{row.vin}</span> : "—",
      },
      {
        id: "vehicle",
        header: "Vehicle",
        truncate: true,
        width: "14%",
        cell: (row) => [row.modelYear, row.make].filter(Boolean).join(" ") || "—",
      },
      {
        id: "status",
        header: "Status",
        width: "8rem",
        cell: (row) => <StatusBadge status={row.status} />,
      },
      {
        id: "scanned",
        header: "Scanned",
        truncate: true,
        width: "14%",
        cell: (row) => formatDateTime(row.createdDate),
      },
    ],
    [],
  );

  const scanRowActions = useMemo<DataTableRowAction<ApiDocumentScanListItem>[]>(
    () => [
      {
        id: "view",
        label: "View",
        icon: <Eye className="h-4 w-4" />,
        onClick: (row) => navigate({ to: "/scans/$id", params: { id: row.id } }),
      },
      {
        id: "delete",
        label: "Delete",
        icon: <Trash2 className="h-4 w-4" />,
        danger: true,
        hidden: () => !canScanDelete,
        onClick: (row) => setConfirmScanDel(row),
      },
    ],
    [canScanDelete, navigate],
  );

  async function submit(values: CustomerFormValues) {
    try {
      await updateMutation.mutateAsync(values);
    } catch (err) {
      notifyApiError(err, `Failed to update ${cfg.labels.entity}`);
    }
  }

  if (customerQuery.isLoading) {
    return (
      <div className="card-elevated grid place-items-center p-12 text-sm text-muted-foreground">
        <Loader2 className="mb-2 h-5 w-5 animate-spin" />
        {cfg.labels.loadingDetail}
      </div>
    );
  }

  if (customerQuery.isError || !customer) {
    return (
      <FormPageCard title="Unable to load customer">
        <div className="flex items-start gap-2 text-sm text-muted-foreground">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <span>
            {(customerQuery.error as unknown as ApiError | undefined)?.message ||
              "Customer not found."}
          </span>
        </div>
        <Button asChild variant="outline" size="sm" className="mt-4">
          <Link to="/customers">{cfg.labels.backLabel}</Link>
        </Button>
      </FormPageCard>
    );
  }

  if (isEditing) {
    return (
      <RequirePermission route={cfg.permissionRoute} action="modify">
        <Form form={form} onSubmit={submit} className="w-full max-w-3xl">
          <FormPageCard
            title={cfg.labels.editTitle}
            back={{ to: "/customers/$id", params: { id }, label: "Back to customer" }}
            headerActions={
              <SwitchField<CustomerFormValues> name="isActive" label="Active" />
            }
            maxWidth="w-full max-w-3xl"
            footer={
              <div className="flex w-full flex-wrap items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    navigate({
                      to: "/customers/$id",
                      params: { id },
                      search: {},
                      replace: true,
                    })
                  }
                  disabled={updateMutation.isPending}
                >
                  Cancel
                </Button>
                <SubmitButton size="sm" loadingText="Saving…">
                  {updateMutation.isPending ? (
                    <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                  ) : null}
                  Save changes
                </SubmitButton>
              </div>
            }
          >
            <CustomerFormFields embedded disabled={updateMutation.isPending} />
          </FormPageCard>
        </Form>
      </RequirePermission>
    );
  }

  const displayName = customerDisplayName(customer);
  const initials = customerInitials(displayName);
  const fullAddress = [
    customer.streetLine1,
    [customer.city, customer.state, customer.zip].filter(Boolean).join(", "),
    customer.country,
  ]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" · ");

  return (
    <RequirePermission route={cfg.permissionRoute} action="read">
      <div className="w-full space-y-6">
        <FormPageCard
          title="Customer details"
          back={{ to: cfg.listPath, label: cfg.labels.backLabel }}
          headerActions={
            <div className="flex flex-wrap items-center gap-2">
              <Can route={cfg.permissionRoute} action="modify">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    navigate({
                      to: "/customers/$id",
                      params: { id },
                      search: { mode: "edit" },
                    })
                  }
                >
                  <Pencil className="h-4 w-4" />
                  {cfg.labels.editButton}
                </Button>
              </Can>
              <Can route={cfg.permissionRoute} action="delete">
                <Button
                  size="sm"
                  variant="outline"
                  className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => setConfirmDel(true)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </Can>
            </div>
          }
          maxWidth="w-full"
        >
          <div className="grid gap-5 lg:grid-cols-[minmax(16rem,22rem)_minmax(0,1fr)]">
            <div className="flex gap-3 sm:gap-4">
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-accent/15 text-base font-semibold text-accent">
                {initials}
              </div>
              <div className="min-w-0 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
                    {displayName}
                  </h2>
                  <ActiveStatusBadge isActive={customer.isActive} />
                </div>
                <div className="space-y-1.5">
                  <DetailLine icon={<Mail className="h-3.5 w-3.5" />}>
                    {dash(customer.email)}
                  </DetailLine>
                  <DetailLine icon={<Phone className="h-3.5 w-3.5" />}>
                    {dash(customer.phone)}
                  </DetailLine>
                  <DetailLine icon={<CalendarDays className="h-3.5 w-3.5" />}>
                    Joined {formatDateTime(customer.createdDate)}
                  </DetailLine>
                  <DetailLine icon={<MapPin className="h-3.5 w-3.5" />}>
                    {fullAddress || "—"}
                  </DetailLine>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
              <MetaChip label="Address" value={dash(customer.streetLine1)} />
              <MetaChip label="City" value={dash(customer.city)} />
              <MetaChip label="State" value={dash(customer.state)} />
              <MetaChip label="ZIP" value={dash(customer.zip)} mono />
              <MetaChip label="Country" value={dash(customer.country)} />
            </div>
          </div>

          {customer.notes ? (
            <div className="mt-5 rounded-lg border border-border/70 bg-muted/20 px-3 py-2.5">
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Notes
              </div>
              <p className="mt-1 whitespace-pre-wrap text-sm text-foreground">
                {customer.notes}
              </p>
            </div>
          ) : null}
        </FormPageCard>

        {canScanRead ? (
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold">Scans</h2>
              <Can route={scanModuleConfig.permissionRoute} action="modify">
                <>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                    className="hidden"
                    onChange={async (event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      if (!file) return;
                      try {
                        await scanMutation.mutateAsync(file);
                      } catch (err) {
                        notifyApiError(err, "Failed to scan document");
                      }
                    }}
                  />
                  <Button
                    size="sm"
                    disabled={scanMutation.isPending}
                    onClick={() => fileRef.current?.click()}
                  >
                    {scanMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ScanLine className="h-4 w-4" />
                    )}
                    {scanMutation.isPending ? "Scanning…" : "Scan document"}
                  </Button>
                </>
              </Can>
            </div>

            <DataTable
              columns={scanColumns}
              rows={scanRows}
              getRowId={(row) => row.id}
              loading={scansQuery.isLoading}
              fetching={scansQuery.isFetching}
              loadingText={scanModuleConfig.labels.loadingList}
              error={
                scansQuery.isError
                  ? {
                      title: "Unable to load scans",
                      message:
                        (scansQuery.error as unknown as ApiError)?.message ||
                        "Please try again.",
                      onRetry: () => {
                        void scansQuery.refetch();
                      },
                    }
                  : null
              }
              emptyState={{
                title: "No scans for this customer",
                description: canScanModify
                  ? "Scan a REG 397 document to attach it to this customer."
                  : "No scanned documents are linked yet.",
                action: canScanModify ? (
                  <Button
                    size="sm"
                    disabled={scanMutation.isPending}
                    onClick={() => fileRef.current?.click()}
                  >
                    <ScanLine className="h-4 w-4" />
                    Scan document
                  </Button>
                ) : undefined,
              }}
              rowActions={scanRowActions}
              pagination={{
                page: scanPage,
                pageSize: scanPageSize,
                totalCount: scanTotalCount,
                totalPages: scanTotalPages,
                onPageChange: setScanPage,
                onPageSizeChange: (size) => {
                  setScanPageSize(size);
                  setScanPage(1);
                },
                itemLabel: "scans",
                disabled: scansQuery.isFetching,
                controlsAlign: "center",
              }}
            />
          </div>
        ) : null}

        {confirmDel ? (
          <div
            className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
            onClick={() => setConfirmDel(false)}
          >
            <div
              className="w-full max-w-md rounded-lg border bg-card p-6"
              onClick={(event) => event.stopPropagation()}
            >
              <h3 className="font-display text-lg font-semibold">Delete customer?</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Soft-delete{" "}
                <span className="font-medium text-foreground">
                  {customerDisplayName(customer)}
                </span>
                . {cfg.labels.deleteConfirm}
              </p>
              <div className="mt-6 flex justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmDel(false)}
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
                      await deleteMutation.mutateAsync();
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

        {confirmScanDel ? (
          <div
            className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
            onClick={() => setConfirmScanDel(null)}
          >
            <div
              className="w-full max-w-md rounded-lg border bg-card p-6"
              onClick={(event) => event.stopPropagation()}
            >
              <h3 className="font-display text-lg font-semibold">Delete scan?</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Soft-delete scan{" "}
                <span className="font-medium text-foreground">
                  {confirmScanDel.buyerName || confirmScanDel.originalFileName}
                </span>
                .
              </p>
              <div className="mt-6 flex justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmScanDel(null)}
                  disabled={deleteScanMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={deleteScanMutation.isPending}
                  onClick={async () => {
                    try {
                      await deleteScanMutation.mutateAsync(confirmScanDel.id);
                    } catch (err) {
                      notifyApiError(err, "Failed to delete scan");
                    }
                  }}
                >
                  {deleteScanMutation.isPending ? (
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
