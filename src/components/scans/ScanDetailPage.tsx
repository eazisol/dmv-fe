import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, FileText, Loader2, ScanLine } from "lucide-react";
import { toast } from "sonner";
import { FormPageCard } from "@/components/FormPageCard";
import { FormFieldHint } from "@/components/form/FormFieldLabel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Can, RequirePermission } from "@/components/Permission";
import { scanModuleConfig as cfg } from "@/lib/scan-module";
import {
  documentScansService,
  resolveUploadUrl,
  type ApiDocumentScan,
  type ApiReg397Fields,
} from "@/lib/api/services/document-scans";
import { notifyApiError, type ApiError } from "@/lib/api/axios";
import { formatDateTime } from "@/lib/module-ui";
import { cn } from "@/lib/utils";

type FieldKey = keyof ApiReg397Fields;

function dash(value: string | boolean | null | undefined) {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  const trimmed = value?.trim();
  return trimmed ? trimmed : "—";
}

function cloneFields(fields: ApiReg397Fields | null | undefined): ApiReg397Fields {
  return structuredClone(fields ?? ({} as ApiReg397Fields));
}

function Field({
  label,
  value,
  mono = false,
  editing = false,
  kind = "text",
  info,
  onChange,
}: {
  label: string;
  value: string | boolean | null | undefined;
  mono?: boolean;
  editing?: boolean;
  kind?: "text" | "bool";
  info?: string;
  onChange?: (value: string | boolean | null) => void;
}) {
  return (
    <div className="min-w-0 space-y-1">
      <div className="flex items-center gap-1.5 text-[12px] font-semibold tracking-wide text-muted-foreground">
        <span>{label}</span>
        {info ? <FormFieldHint description={info} /> : null}
      </div>
      {editing ? (
        kind === "bool" ? (
          <select
            className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
            value={value === true ? "yes" : value === false ? "no" : ""}
            onChange={(e) => {
              const v = e.target.value;
              onChange?.(v === "yes" ? true : v === "no" ? false : null);
            }}
          >
            <option value="">—</option>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        ) : (
          <Input
            value={typeof value === "string" ? value : value == null ? "" : String(value)}
            className={cn(mono && "font-mono text-xs")}
            onChange={(e) => onChange?.(e.target.value)}
          />
        )
      ) : (
        <div className={cn("text-sm text-foreground break-words", mono && "font-mono text-xs")}>
          {dash(value)}
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4 rounded-lg border bg-card p-4 sm:p-5">
      <h3 className="font-display text-base font-semibold">{title}</h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}

function FieldsView({
  fields,
  editing,
  onChange,
}: {
  fields: ApiReg397Fields | null | undefined;
  editing: boolean;
  onChange: (key: FieldKey, value: string | boolean | null) => void;
}) {
  const f = fields ?? ({} as ApiReg397Fields);
  const text = (key: FieldKey, label: string, mono = false, info?: string) => (
    <Field
      label={label}
      value={f[key] as string | null | undefined}
      mono={mono}
      editing={editing}
      info={info}
      onChange={(v) => onChange(key, typeof v === "string" ? v : v == null ? null : String(v))}
    />
  );
  const bool = (key: FieldKey, label: string, info?: string) => (
    <Field
      label={label}
      value={(f[key] as boolean | null | undefined) ?? false}
      editing={editing}
      kind="bool"
      info={info}
      onChange={(v) => onChange(key, v)}
    />
  );

  return (
    <div className="space-y-4">
      <Section title="Vehicle & sale dates">
        {text("dateFirstSoldAsNew", "Date first sold as new VEHICLE (MM/DD/YYYY)")}
        {text("dateFirstOperated", "Date first operated (MM/DD/YYYY)")}
        {text("temporaryLicensePlate", "Temporary license plate", true)}
        {bool("nrmInd", "NRM / IND")}
        {text("make", "Make")}
        {text("yearModel", "Year")}
        {text("model", "Model")}
        {text("bodyType", "Body type")}
        {text("motivePower", "Motive power")}
        {text("numberOfAxles", "Number of axles")}
        {text("unladenWeight", "Unladen weight")}
        {text("vin", "VIN", true)}
        {text("motorcycleEngineNumber", "M/C engine / additional Identification number")}
        {text("ohvMcDealersOnly", "OHV/MOTORCYCLES dealers only")}
        {bool("ohvOnHighwaySelected", "On-Highway")}
        {bool("ohvOffHighwaySelected", "Off-Highway")}
        {text("lengthInches", "Length in inches")}
        {text("widthInches", "Width in inches")}
        {text("gvwr", "GVWR (pickups only)")}
        {text("countyOfResidence", "County of residence")}
      </Section>

      <Section title="Sold to / owner">
        {text("buyerFullName", "Buyer full name")}
        {text("coOwnerAndOr", "AND / OR")}
        {text("equipmentNumber", "Equipment number")}
        {text("driverLicenseOrId", "Driver license / ID", true)}
        {text("driverLicenseState", "DL state")}
        {text("purchaserPhysicalAddress", "BUSINESS OR RESIDENCE ADDRESS")}
        {text("purchaserAptSteNo", "Apt. / Ste. No.")}
        {text("purchaserCity", "City")}
        {text("purchaserState", "State")}
        {text("purchaserZip", "Zip code")}
        {text(
          "purchaserMailingAddress",
          "Mailing address",
          false,
          "If different from above or location if trailer coach",
        )}
        {text("purchaserMailingAptSteNo", "Apt. / Ste. No.")}
        {text("purchaserMailingCity", "City")}
        {text("purchaserMailingState", "State")}
        {text("purchaserMailingZip", "Zip code")}
        {text(
          "lesseeAddress",
          "Lessee address",
          false,
          "Required when different from registered owner above",
        )}
        {text("lesseeAptSteNo", "Apt. / Ste. No.")}
        {text("lesseeCity", "City")}
        {text("lesseeState", "State")}
        {text("lesseeZip", "Zip code")}
        {bool(
          "passengerVehicleForHire",
          "If a passenger vehicle, will it be used for hire or to provide a service of transporting passengers in conjunction with a business?",
        )}
        {text("lienholderOrLegalOwner", "Lienholder / legal owner")}
        {text("lienholderAddress", "Lienholder address")}
        {text("electronicLienholderId", "Electronic lienholder ID", true)}
        {text("soldToDate", "Sold-to date")}
        {bool("buyerSignaturePresent", "Buyer signature present")}
      </Section>

      <Section title="Certificate of cost">
        {text("costLine", "Cost line")}
        {bool(
          "costCompleteVehicleSelected",
          "A — Cost of vehicle purchased as a: Complete vehicle",
        )}
        {bool(
          "costChassisOnlySelected",
          "A — Cost of vehicle purchased as a: Chassis only",
        )}
        {bool(
          "costCabAndChassisSelected",
          "A — Cost of vehicle purchased as a: Cab and chassis",
        )}
        {bool(
          "costLineBSelected",
          "B — Cost of trailer coach including all permanently attached items (wall-to-wall carpeting, factory air conditioning, built-in appliances, etc.)",
        )}
        {text("datePurchasedAcquired", "Date purchased / acquired")}
        {text("costAmount", "Cost amount")}
      </Section>

      <Section title="Odometer disclosure">
        {text("odometerReading", "Odometer reading")}
        {bool("odometerNotActualMileage", "WARNING — ☐ is NOT the actual mileage")}
        {bool(
          "odometerExceedsMechanicalLimits",
          "WARNING — ☐ Mileage EXCEEDS the odometer mechanical limits",
        )}
        {text("dealerNumber", "Dealer number")}
        {text("sellerPermitNumber", "Seller's permit number")}
        {text("odometerDate", "Date")}
        {text("buyerPrintedName", "Buyer printed name")}
        {text("buyerAddress", "Buyer address")}
        {bool("buyerOdometerSignaturePresent", "Buyer signature present")}
        {text("sellerPrintedName", "Seller printed name")}
        {text("sellerAddress", "Seller address")}
        {bool("sellerOdometerSignaturePresent", "Seller signature present")}
      </Section>

      <EvidenceSection evidence={f.evidence} />
    </div>
  );
}

function EvidenceSection({
  evidence,
}: {
  evidence: ApiReg397Fields["evidence"];
}) {
  const items = evidence ?? [];
  if (items.length === 0) return null;

  return (
    <section className="space-y-4 rounded-lg border bg-card p-4 sm:p-5">
      <h3 className="font-display text-base font-semibold">Signatures &amp; evidence</h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const url = resolveUploadUrl(item.imagePath);
          return (
            <div key={item.key || item.title || item.imagePath} className="min-w-0 space-y-2">
              <div className="text-[12px] font-semibold tracking-wide text-muted-foreground">
                {item.title || `${item.role} ${item.kind}`.trim()}
              </div>
              <div className="overflow-hidden rounded-md border bg-muted/30">
                {url ? (
                  <img
                    src={url}
                    alt={item.title || item.kind || "Evidence"}
                    className="mx-auto max-h-40 w-full object-contain bg-white p-2"
                  />
                ) : (
                  <div className="px-3 py-6 text-center text-sm text-muted-foreground">—</div>
                )}
              </div>
              {(item.role || item.kind) && (
                <div className="text-[11px] text-muted-foreground">
                  {[item.role, item.kind].filter(Boolean).join(" · ")}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function ScanDetailPage() {
  const { id } = useParams({ from: "/scans/$id" });
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [...cfg.queryKey, id],
    queryFn: async () => (await documentScansService.getById(id)).data,
  });

  const rescanMutation = useMutation({
    mutationFn: () => documentScansService.rescan(id),
    onSuccess: (res) => {
      toast.success(res.message || "Document rescanned");
      if (res.data) {
        queryClient.setQueryData([...cfg.queryKey, id], res.data);
      }
      void queryClient.invalidateQueries({ queryKey: cfg.queryKey });
    },
  });

  const saveFieldsMutation = useMutation({
    mutationFn: (fields: ApiReg397Fields) => documentScansService.updateFields(id, fields),
    onSuccess: (res) => {
      toast.success(res.message || "Scan fields updated");
      if (res.data) {
        queryClient.setQueryData([...cfg.queryKey, id], res.data);
      }
      void queryClient.invalidateQueries({ queryKey: cfg.queryKey });
    },
  });

  return (
    <RequirePermission route={cfg.permissionRoute} action="read">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link to={cfg.listPath}>
              <ArrowLeft className="h-4 w-4" />
              {cfg.labels.backLabel}
            </Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            {cfg.labels.loadingDetail}
          </div>
        ) : isError || !data ? (
          <FormPageCard title="Unable to load scan">
            <p className="text-sm text-muted-foreground">
              {(error as unknown as ApiError | undefined)?.message || "Scan not found."}
            </p>
            <div className="mt-4 flex gap-2">
              <Button size="sm" variant="outline" onClick={() => void refetch()}>
                Retry
              </Button>
              <Button size="sm" variant="outline" onClick={() => navigate({ to: cfg.listPath })}>
                Back
              </Button>
            </div>
          </FormPageCard>
        ) : (
          <ScanDetailBody
            scan={data}
            rescanning={rescanMutation.isPending}
            saving={saveFieldsMutation.isPending}
            onRescan={async () => {
              try {
                await rescanMutation.mutateAsync();
              } catch (err) {
                notifyApiError(err, "Failed to rescan document");
              }
            }}
            onSaveFields={async (fields) => {
              try {
                await saveFieldsMutation.mutateAsync(fields);
                return true;
              } catch (err) {
                notifyApiError(err, "Failed to save scan fields");
                return false;
              }
            }}
          />
        )}
      </div>
    </RequirePermission>
  );
}

function ScanDetailBody({
  scan,
  rescanning,
  saving,
  onRescan,
  onSaveFields,
}: {
  scan: ApiDocumentScan;
  rescanning: boolean;
  saving: boolean;
  onRescan: () => Promise<void>;
  onSaveFields: (fields: ApiReg397Fields) => Promise<boolean>;
}) {
  const [showOcr, setShowOcr] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<ApiReg397Fields>(() => cloneFields(scan.fields));
  const fileUrl = resolveUploadUrl(scan.filePath);

  useEffect(() => {
    if (!editing) {
      setDraft(cloneFields(scan.fields));
    }
  }, [scan.fields, editing]);

  const setField = (key: FieldKey, value: string | boolean | null) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const exitEdit = () => {
    setDraft(cloneFields(scan.fields));
    setEditing(false);
  };

  const handleToggleEdit = (next: boolean) => {
    if (next) {
      setDraft(cloneFields(scan.fields));
      setEditing(true);
      return;
    }
    exitEdit();
  };

  const handleSave = async () => {
    const ok = await onSaveFields(draft);
    if (ok) setEditing(false);
  };

  return (
    <>
      <FormPageCard
        title={scan.documentTypeLabel}
        subtitle={`${scan.originalFileName} · Page ${scan.sourcePageStart}${
          scan.sourcePageEnd !== scan.sourcePageStart ? `–${scan.sourcePageEnd}` : ""
        } of ${scan.sourcePageCount} · ${formatDateTime(scan.createdDate)}`}
        maxWidth="max-w-5xl"
        headerActions={
          <div className="flex flex-wrap items-center gap-2">
            <Can route={cfg.permissionRoute} action="modify">
              <div className="flex items-center gap-2 rounded-md border px-2.5 py-1.5">
                <span className="text-xs font-medium text-muted-foreground">Edit fields</span>
                <Switch
                  checked={editing}
                  disabled={rescanning || saving}
                  onCheckedChange={handleToggleEdit}
                />
              </div>
            </Can>
            {editing ? (
              <>
                <Button size="sm" variant="outline" disabled={saving} onClick={exitEdit}>
                  Cancel
                </Button>
                <Button size="sm" disabled={saving} onClick={() => void handleSave()}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {saving ? "Saving…" : "Save"}
                </Button>
              </>
            ) : (
              <Can route={cfg.permissionRoute} action="modify">
                <Button size="sm" disabled={rescanning} onClick={() => void onRescan()}>
                  {rescanning ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ScanLine className="h-4 w-4" />
                  )}
                  {rescanning ? "Rescanning…" : "Rescan"}
                </Button>
              </Can>
            )}
          </div>
        }
      >
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide">
            {scan.status}
          </span>
          <span className="rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            {scan.documentType}
          </span>
          {scan.customerId ? (
            <Link
              to="/customers/$id"
              params={{ id: scan.customerId }}
              className="rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-foreground underline-offset-2 hover:underline"
            >
              {scan.customerName || scan.customerNumber || "Customer"}
            </Link>
          ) : null}
          {editing ? (
            <span className="rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-900">
              Editing
            </span>
          ) : null}
          {fileUrl ? (
            <Button size="sm" variant="outline" asChild>
              <a href={fileUrl} target="_blank" rel="noreferrer">
                <FileText className="h-4 w-4" />
                Open original
              </a>
            </Button>
          ) : null}
          {scan.rawOcrText ? (
            <Button size="sm" variant="outline" onClick={() => setShowOcr((v) => !v)}>
              {showOcr ? "Hide OCR text" : "Show OCR text"}
            </Button>
          ) : null}
        </div>

        {showOcr && scan.rawOcrText ? (
          <pre className="mb-4 max-h-64 overflow-auto whitespace-pre-wrap rounded-md border bg-muted/40 p-3 text-[11px] leading-relaxed text-muted-foreground">
            {scan.rawOcrText}
          </pre>
        ) : null}

        <FieldsView
          fields={editing ? draft : scan.fields}
          editing={editing}
          onChange={setField}
        />
      </FormPageCard>
    </>
  );
}
