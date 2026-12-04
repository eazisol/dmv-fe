import { useMemo, useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { FormPageCard } from "@/components/FormPageCard";
import { Button } from "@/components/ui/button";
import { RequirePermission, usePermission } from "@/components/Permission";
import {
  buildEmptyManualScan,
  ScanDetailBody,
} from "@/components/scans/ScanDetailPage";
import { notifyApiError } from "@/lib/api/axios";
import {
  DOCUMENT_SCAN_TYPE_OPTIONS,
  documentScansService,
  getDocumentScanDisplayLabel,
  type ApiScanFields,
} from "@/lib/api/services/document-scans";
import { parseScanApiFieldErrors } from "@/lib/scan-form-validation";
import { scanModuleConfig as cfg } from "@/lib/scan-module";

const ALLOWED_TYPES = new Set(
  DOCUMENT_SCAN_TYPE_OPTIONS.map((o) => o.value as string),
);

export function ScanManualCreatePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const canModify = usePermission({ route: cfg.permissionRoute, action: "modify" });
  const search = useSearch({ from: "/scans/new" });
  const documentType = String(search.documentType ?? "").trim();
  const customerId = search.customerId?.trim() || undefined;

  const [saving, setSaving] = useState(false);

  const scan = useMemo(
    () =>
      buildEmptyManualScan({
        documentType,
        customerId,
      }),
    [documentType, customerId],
  );

  const createMutation = useMutation({
    mutationFn: async (fields: ApiScanFields) => {
      const created = await documentScansService.createManual({
        documentType,
        customerId,
      });
      const id = created.data?.id;
      if (!id) {
        throw new Error(created.message || "Form was created without an id");
      }
      try {
        const updated = await documentScansService.updateFields(id, fields);
        return { id, updated };
      } catch (err) {
        // Keep the Scan table clean if field save fails after draft create.
        try {
          await documentScansService.remove(id);
        } catch {
          /* ignore cleanup failure */
        }
        throw err;
      }
    },
  });

  const invalidType = !documentType || !ALLOWED_TYPES.has(documentType);

  const discard = () => {
    void navigate({ to: cfg.listPath });
  };

  if (!canModify) {
    return (
      <RequirePermission route={cfg.permissionRoute} action="modify">
        <div />
      </RequirePermission>
    );
  }

  if (invalidType) {
    return (
      <RequirePermission route={cfg.permissionRoute} action="modify">
        <FormPageCard title="Choose a document type" maxWidth="w-full">
          <p className="text-sm text-muted-foreground">
            Open Create manually from the scans list and select a form type first.
          </p>
          <div className="mt-4">
            <Button size="sm" variant="outline" onClick={discard}>
              Back to scans
            </Button>
          </div>
        </FormPageCard>
      </RequirePermission>
    );
  }

  return (
    <RequirePermission route={cfg.permissionRoute} action="modify">
      <div className="w-full space-y-4">
        {saving ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Creating form…
          </div>
        ) : null}
        <ScanDetailBody
          scan={scan}
          scanId="new"
          startEditing
          isNew
          rescanning={false}
          saving={saving || createMutation.isPending}
          onRescan={async () => undefined}
          onDiscardNew={discard}
          onSaveFields={async (fields) => {
            setSaving(true);
            try {
              const { id, updated } = await createMutation.mutateAsync(fields);
              toast.success(updated.message || "Form created");
              if (updated.data) {
                queryClient.setQueryData([...cfg.queryKey, id], updated.data);
              }
              void queryClient.invalidateQueries({ queryKey: cfg.queryKey });
              await navigate({
                to: "/scans/$id",
                params: { id },
                search: {},
                replace: true,
              });
              return { ok: true as const };
            } catch (err) {
              const fieldErrors = parseScanApiFieldErrors(err);
              if (Object.keys(fieldErrors).length === 0) {
                notifyApiError(err, "Failed to create form");
              }
              return { ok: false as const, fieldErrors };
            } finally {
              setSaving(false);
            }
          }}
        />
        <p className="text-xs text-muted-foreground">
          {getDocumentScanDisplayLabel(documentType)} is not saved until you click Save.
        </p>
      </div>
    </RequirePermission>
  );
}
