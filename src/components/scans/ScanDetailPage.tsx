import { Link, useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarDays,
  Car,
  Eye,
  FileText,
  Gauge,
  Loader2,
  Pencil,
  PenLine,
  ScanLine,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { FormPageCard } from "@/components/FormPageCard";
import { FormFieldHint } from "@/components/form/FormFieldLabel";
import { Modal } from "@/components/Modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Can, RequirePermission, usePermission } from "@/components/Permission";
import { scanModuleConfig as cfg } from "@/lib/scan-module";
import {
  documentScansService,
  resolveUploadUrl,
  type ApiDocumentEvidence,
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
  className,
  onChange,
}: {
  label: string;
  value: string | boolean | null | undefined;
  mono?: boolean;
  editing?: boolean;
  kind?: "text" | "bool";
  info?: string;
  className?: string;
  onChange?: (value: string | boolean | null) => void;
}) {
  return (
    <div className={cn("min-w-0 space-y-1", className)}>
      <div className="flex items-center gap-1.5 text-[13px] font-bold tracking-[0.02em] text-foreground/90">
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
        <div
          className={cn(
            "whitespace-normal break-words text-[12px] font-normal text-muted-foreground",
            mono && "font-mono text-[11px]",
          )}
        >
          {dash(value)}
        </div>
      )}
    </div>
  );
}

function DossierSection({
  title,
  icon,
  children,
  className,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl border border-border/70 bg-card/90 shadow-[0_12px_40px_-28px_rgba(0,0,0,0.45)]",
        className,
      )}
    >
      <header className="flex items-center gap-2.5 border-b border-border/60 bg-gradient-to-r from-accent/10 via-muted/30 to-transparent px-4 py-2.5">
        <span className="grid h-7 w-7 place-items-center rounded-md bg-accent/15 text-accent">
          {icon}
        </span>
        <h3 className="font-display text-xs font-semibold uppercase tracking-[0.1em] text-foreground">
          {title}
        </h3>
      </header>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

function FieldGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {children}
    </div>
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
      {/* REG 397 sequence; one 4-col grid so every row has the same count */}
      <DossierSection title="Vehicle & sale dates" icon={<Car className="h-3.5 w-3.5" />}>
        <FieldGrid>
          {text("dateFirstSoldAsNew", "Date first sold as new")}
          {text("dateFirstOperated", "Date first operated")}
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
          {text("motorcycleEngineNumber", "M/C engine / additional ID")}
          {text("ohvMcDealersOnly", "OHV / MC dealers only")}
          {bool("ohvOnHighwaySelected", "On-Highway")}
          {bool("ohvOffHighwaySelected", "Off-Highway")}
          {text("lengthInches", "Length in inches")}
          {text("widthInches", "Width in inches")}
          {text("gvwr", "GVWR (pickups only)")}
          {text("countyOfResidence", "County of residence")}
        </FieldGrid>
      </DossierSection>

      <DossierSection title="Sold to / owner" icon={<UserRound className="h-3.5 w-3.5" />}>
        <FieldGrid>
          {text("buyerFullName", "Buyer full name")}
          {text("coOwnerAndOr", "AND / OR")}
          {text("equipmentNumber", "Equipment number")}
          {text("driverLicenseOrId", "Driver license / ID", true)}
          {text("driverLicenseState", "DL state")}
          {text("purchaserPhysicalAddress", "Business or residence address")}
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
          {bool("passengerVehicleForHire", "Passenger vehicle used for hire / transport service?")}
          {text("lienholderOrLegalOwner", "Lienholder / legal owner")}
          {text("lienholderAddress", "Lienholder address")}
          {text("electronicLienholderId", "Electronic lienholder ID", true)}
          {text("soldToDate", "Sold-to date")}
          {bool("buyerSignaturePresent", "Buyer signature present")}
        </FieldGrid>
      </DossierSection>

      <DossierSection title="Certificate of cost" icon={<CalendarDays className="h-3.5 w-3.5" />}>
        <FieldGrid>
          {text("costLine", "Cost line")}
          {bool("costCompleteVehicleSelected", "A — Complete vehicle")}
          {bool("costChassisOnlySelected", "A — Chassis only")}
          {bool("costCabAndChassisSelected", "A — Cab and chassis")}
          {bool("costLineBSelected", "B — Trailer coach (permanently attached items)")}
          {text("datePurchasedAcquired", "Date purchased / acquired")}
          {text("costAmount", "Cost amount")}
        </FieldGrid>
      </DossierSection>

      <DossierSection title="Odometer disclosure" icon={<Gauge className="h-3.5 w-3.5" />}>
        <FieldGrid>
          {text("odometerReading", "Odometer reading")}
          {bool("odometerNotActualMileage", "Not the actual mileage")}
          {bool("odometerExceedsMechanicalLimits", "Exceeds mechanical limits")}
          {text("dealerNumber", "Dealer number")}
          {text("sellerPermitNumber", "Seller's permit number")}
          {text("odometerDate", "Date")}
          {text("buyerPrintedName", "Buyer printed name")}
          {text("buyerAddress", "Buyer address")}
          {bool("buyerOdometerSignaturePresent", "Buyer signature present")}
          {text("sellerPrintedName", "Seller printed name")}
          {text("sellerAddress", "Seller address")}
          {bool("sellerOdometerSignaturePresent", "Seller signature present")}
        </FieldGrid>
      </DossierSection>

      <EvidenceSection evidence={f.evidence} />
    </div>
  );
}

function evidenceParty(item: ApiDocumentEvidence): "buyer" | "seller" | "other" {
  const blob = `${item.role ?? ""} ${item.title ?? ""} ${item.key ?? ""}`.toLowerCase();
  if (blob.includes("seller")) return "seller";
  if (blob.includes("buyer") || blob.includes("applicant")) return "buyer";
  return "other";
}

function evidenceLabel(item: ApiDocumentEvidence) {
  const title = item.title?.trim();
  if (title) return title;
  return [item.role, item.kind].filter(Boolean).join(" · ") || "Signature";
}

function EvidenceSection({
  evidence,
}: {
  evidence: ApiReg397Fields["evidence"];
}) {
  const items = evidence ?? [];
  const [preview, setPreview] = useState<ApiDocumentEvidence | null>(null);
  if (items.length === 0) return null;

  const buyerItems = items.filter((item) => evidenceParty(item) === "buyer");
  const sellerItems = items.filter((item) => evidenceParty(item) === "seller");
  const otherItems = items.filter((item) => evidenceParty(item) === "other");
  const previewUrl = preview ? resolveUploadUrl(preview.imagePath) : "";
  const previewParty = preview ? evidenceParty(preview) : "other";
  const previewWhose =
    previewParty === "buyer"
      ? "Buyer signature"
      : previewParty === "seller"
        ? "Seller signature"
        : "Signature";

  return (
    <>
      <DossierSection title="Signatures & evidence" icon={<PenLine className="h-3.5 w-3.5" />}>
        <div className="space-y-5">
          <SignatureGroup
            heading="Buyer signatures"
            emptyText="No buyer signatures found."
            items={buyerItems}
            onView={setPreview}
          />
          <SignatureGroup
            heading="Seller signatures"
            emptyText="No seller signatures found."
            items={sellerItems}
            onView={setPreview}
          />
          {otherItems.length > 0 ? (
            <SignatureGroup
              heading="Other evidence"
              emptyText="No other evidence found."
              items={otherItems}
              onView={setPreview}
            />
          ) : null}
        </div>
      </DossierSection>

      <Modal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        title={previewWhose}
        subtitle={preview ? evidenceLabel(preview) : undefined}
        size="xl"
        footer={
          <div className="flex justify-end">
            <Button size="sm" variant="outline" onClick={() => setPreview(null)}>
              Close
            </Button>
          </div>
        }
      >
        {previewUrl ? (
          <div className="overflow-auto rounded-lg border border-border/60 bg-white p-3">
            <img
              src={previewUrl}
              alt={preview ? evidenceLabel(preview) : "Signature preview"}
              className="mx-auto max-h-[70vh] w-auto max-w-full object-contain"
            />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Signature image is unavailable.</p>
        )}
      </Modal>
    </>
  );
}

function SignatureGroup({
  heading,
  emptyText,
  items,
  onView,
}: {
  heading: string;
  emptyText: string;
  items: ApiDocumentEvidence[];
  onView: (item: ApiDocumentEvidence) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2">
        <h4 className="text-[13px] font-bold tracking-[0.02em] text-foreground/90">{heading}</h4>
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          {items.length} {items.length === 1 ? "signature" : "signatures"}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="text-[12px] text-muted-foreground">{emptyText}</p>
      ) : (
        <FieldGrid>
          {items.map((item, index) => {
            const url = resolveUploadUrl(item.imagePath);
            const party = evidenceParty(item);
            const whose =
              party === "buyer" ? "Buyer" : party === "seller" ? "Seller" : "Evidence";
            const label = evidenceLabel(item);

            return (
              <div
                key={item.key || item.imagePath || `${heading}-${index}`}
                className="min-w-0 space-y-2 rounded-lg border border-border/60 bg-card/60 p-3"
              >
                <div className="space-y-0.5">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                    {whose} signature
                  </div>
                  <div className="text-[13px] font-bold tracking-[0.02em] text-foreground/90">
                    {label}
                  </div>
                </div>

                <div className="overflow-hidden rounded-md border border-border/60 bg-muted/30">
                  {url ? (
                    <img
                      src={url}
                      alt={label}
                      className="mx-auto h-28 w-full object-contain bg-white p-2"
                    />
                  ) : (
                    <div className="px-3 py-6 text-center text-[12px] text-muted-foreground">—</div>
                  )}
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  disabled={!url}
                  onClick={() => onView(item)}
                >
                  <Eye className="h-4 w-4" />
                  View Signature
                </Button>
              </div>
            );
          })}
        </FieldGrid>
      )}
    </div>
  );
}

export function ScanDetailPage() {
  const { id } = useParams({ from: "/scans/$id" });
  const search = useSearch({ from: "/scans/$id" });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const canModify = usePermission({ route: cfg.permissionRoute, action: "modify" });
  const startEditing = search.mode === "edit" && canModify;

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
      <div className="w-full space-y-4">
        {isLoading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            {cfg.labels.loadingDetail}
          </div>
        ) : isError || !data ? (
          <FormPageCard title="Unable to load scan" maxWidth="w-full">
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
            scanId={id}
            startEditing={startEditing}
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
  scanId,
  startEditing,
  rescanning,
  saving,
  onRescan,
  onSaveFields,
}: {
  scan: ApiDocumentScan;
  scanId: string;
  startEditing: boolean;
  rescanning: boolean;
  saving: boolean;
  onRescan: () => Promise<void>;
  onSaveFields: (fields: ApiReg397Fields) => Promise<boolean>;
}) {
  const navigate = useNavigate();
  const [showOcr, setShowOcr] = useState(false);
  const [editing, setEditing] = useState(startEditing);
  const [draft, setDraft] = useState<ApiReg397Fields>(() => cloneFields(scan.fields));
  const fileUrl = resolveUploadUrl(scan.filePath);

  useEffect(() => {
    setEditing(startEditing);
  }, [startEditing]);

  useEffect(() => {
    if (!editing) {
      setDraft(cloneFields(scan.fields));
    }
  }, [scan.fields, editing]);

  const setField = (key: FieldKey, value: string | boolean | null) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const setEditMode = (next: boolean) => {
    setEditing(next);
    void navigate({
      to: "/scans/$id",
      params: { id: scanId },
      search: next ? { mode: "edit" } : {},
      replace: true,
    });
  };

  const openEdit = () => {
    setDraft(cloneFields(scan.fields));
    setEditMode(true);
  };

  const exitEdit = () => {
    setDraft(cloneFields(scan.fields));
    setEditMode(false);
  };

  const handleSave = async () => {
    const ok = await onSaveFields(draft);
    if (ok) setEditMode(false);
  };

  const vehicleLine = [scan.modelYear ?? scan.fields?.yearModel, scan.make ?? scan.fields?.make]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="w-full space-y-4">
      <section
        className="relative overflow-hidden rounded-2xl border border-border/60 text-primary-foreground shadow-[0_24px_60px_-36px_rgba(0,0,0,0.55)]"
        style={{
          backgroundImage: [
            "linear-gradient(145deg, var(--primary) 0%, color-mix(in oklch, var(--primary) 58%, var(--accent) 42%) 48%, color-mix(in oklch, var(--primary) 28%, var(--accent) 72%) 100%)",
            "radial-gradient(circle at 14% 18%, color-mix(in oklch, var(--accent) 45%, transparent), transparent 44%)",
            "radial-gradient(circle at 88% 12%, color-mix(in oklch, var(--primary-foreground) 16%, transparent), transparent 36%)",
          ].join(", "),
        }}
      >
        <div className="relative z-10 space-y-2.5 p-3.5 sm:p-4">
          <div className="flex flex-wrap items-start justify-between gap-2.5">
            <div className="min-w-0 space-y-1.5">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 -ml-2 gap-1.5 px-2 text-white/80 hover:bg-white/10 hover:text-white"
                asChild
              >
                <Link to={cfg.listPath}>
                  <ArrowLeft className="h-4 w-4" />
                  {cfg.labels.backLabel}
                </Link>
              </Button>
              <div className="space-y-0.5">
             
                <h1 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
                  {scan.documentTypeLabel}
                </h1>
               
              </div>
              <div className="flex flex-wrap gap-1.5">
                <span className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-white">
                  {scan.status}
                </span>
                <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-white">
                  {scan.documentType}
                </span>
                {editing ? (
                  <span className="inline-flex items-center rounded-full border border-amber-300/80 bg-amber-300 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-950">
                    Editing
                  </span>
                ) : null}
                {scan.customerId ? (
                  <Link
                    to="/customers/$id"
                    params={{ id: scan.customerId }}
                    className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-white underline-offset-2 hover:underline"
                  >
                    {scan.customerName || scan.customerNumber || "Customer"}
                  </Link>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {editing ? (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-white/40 bg-transparent text-white hover:bg-white/15 hover:!text-white"
                    disabled={saving}
                    onClick={exitEdit}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    className="bg-white text-foreground hover:bg-white/90"
                    disabled={saving}
                    onClick={() => void handleSave()}
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    {saving ? "Saving…" : "Save"}
                  </Button>
                </>
              ) : (
                <>
                  <Can route={cfg.permissionRoute} action="modify">
                    <Button
                      size="sm"
                      variant="secondary"
                      className="bg-white text-foreground hover:bg-white/90"
                      disabled={rescanning || saving}
                      onClick={openEdit}
                    >
                      <Pencil className="h-4 w-4" />
                      Edit
                    </Button>
                  </Can>
                  <Can route={cfg.permissionRoute} action="modify">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-white/40 bg-transparent text-white hover:bg-white/15 hover:!text-white"
                      disabled={rescanning}
                      onClick={() => void onRescan()}
                    >
                      {rescanning ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ScanLine className="h-4 w-4" />
                      )}
                      {rescanning ? "Rescanning…" : "Rescan"}
                    </Button>
                  </Can>
                </>
              )}
              {fileUrl ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="border-white/40 bg-transparent text-white hover:bg-white/15 hover:!text-white"
                  asChild
                >
                  <a href={fileUrl} target="_blank" rel="noreferrer" className="text-white hover:!text-white">
                    <FileText className="h-4 w-4" />
                    Open original
                  </a>
                </Button>
              ) : null}
              {scan.rawOcrText ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="border-white/40 bg-transparent text-white hover:bg-white/15 hover:!text-white"
                  onClick={() => setShowOcr((v) => !v)}
                >
                  {showOcr ? "Hide OCR text" : "Show OCR text"}
                </Button>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-0 gap-y-1.5 border-t border-white/15 pt-2.5 text-sm">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/55">
                Buyer
              </div>
              <div className="text-sm text-white/90">
                {dash(scan.fields?.buyerFullName || scan.customerName)}
              </div>
            </div>
            <span className="mx-3 hidden h-4 w-px bg-white/25 sm:inline-block" aria-hidden />
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/55">
                VIN
              </div>
              <div className="font-mono text-[13px] text-white/90">{dash(scan.fields?.vin)}</div>
            </div>
            <span className="mx-3 hidden h-4 w-px bg-white/25 sm:inline-block" aria-hidden />
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/55">
                Temp plate
              </div>
              <div className="font-mono text-[13px] text-white/90">
                {dash(scan.fields?.temporaryLicensePlate)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {showOcr && scan.rawOcrText ? (
        <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-xl border border-border/70 bg-muted/40 p-3 text-[11px] leading-relaxed text-muted-foreground">
          {scan.rawOcrText}
        </pre>
      ) : null}

      <FieldsView
        fields={editing ? draft : scan.fields}
        editing={editing}
        onChange={setField}
      />
    </div>
  );
}
