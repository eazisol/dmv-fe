import { Link, useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Loader2,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { FormPageCard } from "@/components/FormPageCard";
import { Button } from "@/components/ui/button";
import { Form, SubmitButton, SwitchField } from "@/components/form";
import { Can, RequirePermission, usePermission } from "@/components/Permission";
import { ActiveStatusBadge } from "@/components/StatusBadge";
import { EltFormFields } from "@/components/elts/EltFormFields";
import { eltsService, eltDisplayName } from "@/lib/api/services/elts";
import { notifyApiError, type ApiError } from "@/lib/api/axios";
import { eltModuleConfig as cfg } from "@/lib/elt-module";
import {
  emptyEltFormValues,
  eltFormSchema,
  eltToFormValues,
  toUpdateEltPayload,
  type EltFormValues,
} from "@/lib/elt-form";
import { formatDateTime } from "@/lib/module-ui";
import { cn } from "@/lib/utils";

function dash(value: string | null | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : "—";
}

function Field({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0 space-y-1 border-b border-border pb-2.5">
      <div className="text-[13px] font-bold tracking-[0.02em] text-foreground/90">
        {label}
      </div>
      <div
        className={cn(
          "whitespace-normal break-words text-[12px] font-normal text-muted-foreground",
          mono && "font-mono text-[11px]",
        )}
      >
        {value}
      </div>
    </div>
  );
}

export function EltDetailPage() {
  const { id } = useParams({ from: "/elts/$id" });
  const search = useSearch({ from: "/elts/$id" });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const canModify = usePermission({ route: cfg.permissionRoute, action: "modify" });
  const isEditing = search.mode === "edit" && canModify;
  const [confirmDel, setConfirmDel] = useState(false);

  const itemQuery = useQuery({
    queryKey: [...cfg.queryKey, id],
    queryFn: async () => (await eltsService.getById(id)).data,
    enabled: Boolean(id),
  });
  const item = itemQuery.data;

  const defaults = useMemo<EltFormValues>(
    () => (item ? eltToFormValues(item) : emptyEltFormValues),
    [item],
  );

  const form = useForm<EltFormValues>({
    resolver: zodResolver(eltFormSchema),
    defaultValues: defaults,
  });

  useEffect(() => {
    if (!item) return;
    form.reset(defaults);
  }, [item, defaults, form]);

  const updateMutation = useMutation({
    mutationFn: (values: EltFormValues) =>
      eltsService.update(id, toUpdateEltPayload(values)),
    onSuccess: (res) => {
      toast.success(res.message || `${cfg.labels.entityTitle} updated`);
      queryClient.setQueryData([...cfg.queryKey, id], res.data);
      queryClient.invalidateQueries({ queryKey: cfg.queryKey });
      navigate({ to: "/elts/$id", params: { id }, search: {}, replace: true });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => eltsService.remove(id),
    onSuccess: (res) => {
      toast.success(res.message || `${cfg.labels.entityTitle} deleted`);
      queryClient.invalidateQueries({ queryKey: cfg.queryKey });
      navigate({ to: cfg.listPath, search: cfg.listSearch });
    },
  });

  async function submit(values: EltFormValues) {
    try {
      await updateMutation.mutateAsync(values);
    } catch (err) {
      notifyApiError(err, `Failed to update ${cfg.labels.entity}`);
    }
  }

  if (itemQuery.isLoading) {
    return (
      <div className="card-elevated grid place-items-center p-12 text-sm text-muted-foreground">
        <Loader2 className="mb-2 h-5 w-5 animate-spin" />
        {cfg.labels.loadingDetail}
      </div>
    );
  }

  if (itemQuery.isError || !item) {
    return (
      <FormPageCard title="Unable to load ELT">
        <div className="flex items-start gap-2 text-sm text-muted-foreground">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <span>
            {(itemQuery.error as unknown as ApiError | undefined)?.message ||
              "ELT number not found."}
          </span>
        </div>
        <Button asChild variant="outline" size="sm" className="mt-4">
          <Link to={cfg.listPath} search={cfg.listSearch}>
            {cfg.labels.backLabel}
          </Link>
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
            back={{ to: "/elts/$id", params: { id }, label: "Back to ELT" }}
            headerActions={<SwitchField<EltFormValues> name="isActive" label="Active" />}
            maxWidth="w-full max-w-3xl"
            footer={
              <div className="flex w-full flex-wrap items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    navigate({
                      to: "/elts/$id",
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
            <EltFormFields embedded disabled={updateMutation.isPending} />
          </FormPageCard>
        </Form>
      </RequirePermission>
    );
  }

  return (
    <RequirePermission route={cfg.permissionRoute} action="read">
      <div className="space-y-6">
        <FormPageCard
          title={eltDisplayName(item)}
          back={{
            to: cfg.listPath,
            search: { ...cfg.listSearch },
            label: cfg.labels.backLabel,
          }}
          headerActions={
            <div className="flex flex-wrap items-center gap-2">
              {item.isFavorite ? (
                <span className="inline-flex items-center gap-1 rounded-md border border-amber-300/70 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-950">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  Favorite
                </span>
              ) : null}
              <ActiveStatusBadge isActive={item.isActive} />
              <Can route={cfg.permissionRoute} action="modify">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    navigate({
                      to: "/elts/$id",
                      params: { id },
                      search: { mode: "edit" },
                    })
                  }
                >
                  <Pencil className="h-4 w-4" />
                  Edit
                </Button>
              </Can>
              <Can route={cfg.permissionRoute} action="delete">
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => setConfirmDel(true)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </Can>
            </div>
          }
          maxWidth="w-full max-w-3xl"
        >
          <div className="grid gap-6 md:grid-cols-2">
            <section className="space-y-3">
              <div className="text-sm font-semibold">Details</div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Lienholder Name" value={dash(item.name)} />
                <Field label="ELT ID" value={item.code} mono />
              </div>
            </section>
            <section className="space-y-3">
              <div className="text-sm font-semibold">Address</div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Lienholder Address" value={dash(item.street)} />
                <Field label="City" value={dash(item.city)} />
                <Field label="State" value={dash(item.state)} />
                <Field label="Zip" value={dash(item.zip)} mono />
              </div>
            </section>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Created {formatDateTime(item.createdDate)}
            {item.editDate ? ` · Updated ${formatDateTime(item.editDate)}` : ""}
          </p>
        </FormPageCard>

        {confirmDel ? (
          <div
            className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
            onClick={() => setConfirmDel(false)}
          >
            <div
              className="w-full max-w-md min-w-0 overflow-hidden rounded-lg border bg-card p-6"
              onClick={(event) => event.stopPropagation()}
            >
              <h3 className="font-display text-lg font-semibold">Delete ELT?</h3>
              <p className="mt-2 break-words text-sm text-muted-foreground">
                Soft-delete{" "}
                <span className="font-medium text-foreground [overflow-wrap:anywhere]">
                  {eltDisplayName(item)}
                </span>
                . {cfg.labels.deleteConfirm}
              </p>
              <div className="mt-6 flex flex-wrap justify-end gap-2">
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
      </div>
    </RequirePermission>
  );
}
