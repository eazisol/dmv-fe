import { Link, useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarDays,
  Car,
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Can, RequirePermission, usePermission } from "@/components/Permission";
import { scanModuleConfig as cfg } from "@/lib/scan-module";
import {
  DOCUMENT_SCAN_TYPES,
  documentScansService,
  resolveUploadUrl,
  type ApiDocumentEvidence,
  type ApiDocumentScan,
  type ApiReg156Fields,
  type ApiReg227Fields,
  type ApiReg262Fields,
  type ApiReg343Fields,
  type ApiReg397Fields,
  type ApiReg51Fields,
  type ApiScanFields,
} from "@/lib/api/services/document-scans";
import {
  Reg156FieldsView,
  Reg227FieldsView,
  Reg262FieldsView,
  Reg343FieldsView,
} from "@/components/scans/ScanExtraFormViews";
import { notifyApiError, type ApiError } from "@/lib/api/axios";
import {
  firstScanErrorField,
  getScanRequiredFieldKeys,
  validateScanFields,
  type ScanFieldErrors,
} from "@/lib/scan-form-validation";
import { cn } from "@/lib/utils";

type Reg397FieldKey = keyof ApiReg397Fields;
type Reg51FieldKey = keyof ApiReg51Fields;

function dash(value: string | boolean | null | undefined) {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  const trimmed = value?.trim();
  return trimmed ? trimmed : "—";
}

function cloneOf<T extends object>(fields: T | null | undefined): T {
  return structuredClone(fields ?? ({} as T));
}

function heroBuyer(scan: ApiDocumentScan) {
  return (
    scan.reg343Fields?.buyerFullName ||
    scan.reg156Fields?.buyerFullName ||
    scan.reg262Fields?.buyerFullName ||
    scan.reg227Fields?.buyerFullName ||
    scan.reg51Fields?.buyerFullName ||
    scan.fields?.buyerFullName ||
    scan.customerName
  );
}

function heroVin(scan: ApiDocumentScan) {
  return (
    scan.reg343Fields?.vin ||
    scan.reg156Fields?.vin ||
    scan.reg262Fields?.vin ||
    scan.reg227Fields?.vin ||
    scan.reg51Fields?.vin ||
    scan.fields?.vin ||
    scan.vin
  );
}

function heroPlate(scan: ApiDocumentScan) {
  return (
    scan.reg343Fields?.licensePlateNumber ||
    scan.reg156Fields?.licensePlateNumber ||
    scan.reg262Fields?.licensePlateNumber ||
    scan.reg227Fields?.licensePlateNumber ||
    scan.reg51Fields?.temporaryLicensePlate ||
    scan.fields?.temporaryLicensePlate
  );
}

function Field({
  label,
  value,
  mono = false,
  editing = false,
  kind = "text",
  info,
  className,
  invalid = false,
  required = false,
  fieldKey,
  onChange,
}: {
  label: string;
  value: string | boolean | null | undefined;
  mono?: boolean;
  editing?: boolean;
  kind?: "text" | "bool";
  info?: string;
  className?: string;
  invalid?: boolean;
  required?: boolean;
  fieldKey?: string;
  onChange?: (value: string | boolean | null) => void;
}) {
  const showRequired = editing && required;
  return (
    <div className={cn("min-w-0 space-y-1", className)} data-field={fieldKey}>
      <div className="flex items-center gap-1.5 text-[13px] font-bold tracking-[0.02em] text-foreground/90">
        <span>
          {label}
          {showRequired ? (
            <span className="ml-0.5 text-destructive" aria-hidden>
              *
            </span>
          ) : null}
        </span>
        {info ? <FormFieldHint description={info} /> : null}
      </div>
      {editing ? (
        kind === "bool" ? (
          <select
            name={fieldKey}
            aria-invalid={invalid || undefined}
            aria-required={showRequired || undefined}
            className={cn(
              "flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm",
              invalid && "border-destructive focus-visible:ring-destructive",
            )}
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
            name={fieldKey}
            value={typeof value === "string" ? value : value == null ? "" : String(value)}
            aria-invalid={invalid || undefined}
            aria-required={showRequired || undefined}
            className={cn(
              mono && "font-mono text-xs",
              invalid && "border-destructive focus-visible:ring-destructive",
            )}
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

/** Equal-width grid: 5 fields per row on desktop. */
function FieldGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
      {children}
    </div>
  );
}

function FieldsView({
  fields,
  editing,
  onChange,
  invalidFields,
  requiredFields,
}: {
  fields: ApiReg397Fields | null | undefined;
  editing: boolean;
  onChange: (key: Reg397FieldKey, value: string | boolean | null) => void;
  invalidFields?: Record<string, string>;
  requiredFields?: ReadonlySet<string>;
}) {
  const f = fields ?? ({} as ApiReg397Fields);
  const text = (key: Reg397FieldKey, label: string, mono = false, info?: string) => (
    <Field
      fieldKey={key}
      label={label}
      value={f[key] as string | null | undefined}
      mono={mono}
      editing={editing}
      info={info}
      invalid={Boolean(invalidFields?.[key])}
      required={requiredFields?.has(key)}
      onChange={(v) => onChange(key, typeof v === "string" ? v : v == null ? null : String(v))}
    />
  );
  const bool = (key: Reg397FieldKey, label: string, info?: string) => (
    <Field
      fieldKey={key}
      label={label}
      value={(f[key] as boolean | null | undefined) ?? false}
      editing={editing}
      kind="bool"
      info={info}
      invalid={Boolean(invalidFields?.[key])}
      required={requiredFields?.has(key)}
      onChange={(v) => onChange(key, v)}
    />
  );

  return (
    <div className="space-y-4">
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
          {text("purchaserMailingAddress", "Mailing address", false, "If different from above or location if trailer coach")}
          {text("purchaserMailingAptSteNo", "Apt. / Ste. No.")}
          {text("purchaserMailingCity", "City")}
          {text("purchaserMailingState", "State")}
          {text("purchaserMailingZip", "Zip code")}
          {text("lesseeAddress", "Lessee address", false, "Required when different from registered owner above")}
          {text("lesseeAptSteNo", "Apt. / Ste. No.")}
          {text("lesseeCity", "City")}
          {text("lesseeState", "State")}
          {text("lesseeZip", "Zip code")}
          {bool(
            "passengerVehicleForHire",
            "Passenger vehicle for hire?",
            "Passenger vehicle used for hire / transport service?",
          )}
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
          {bool(
            "costLineBSelected",
            "B — Trailer coach",
            "B — Trailer coach (permanently attached items)",
          )}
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

function Reg51FieldsView({
  fields,
  editing,
  onChange,
  invalidFields,
  requiredFields,
}: {
  fields: ApiReg51Fields | null | undefined;
  editing: boolean;
  onChange: (key: Reg51FieldKey, value: string | boolean | null) => void;
  invalidFields?: Record<string, string>;
  requiredFields?: ReadonlySet<string>;
}) {
  const f = fields ?? ({} as ApiReg51Fields);
  const text = (key: Reg51FieldKey, label: string, mono = false, info?: string) => (
    <Field
      fieldKey={key}
      label={label}
      value={f[key] as string | null | undefined}
      mono={mono}
      editing={editing}
      info={info}
      invalid={Boolean(invalidFields?.[key])}
      required={requiredFields?.has(key)}
      onChange={(v) => onChange(key, typeof v === "string" ? v : v == null ? null : String(v))}
    />
  );
  const bool = (key: Reg51FieldKey, label: string, info?: string) => (
    <Field
      fieldKey={key}
      label={label}
      value={(f[key] as boolean | null | undefined) ?? false}
      editing={editing}
      kind="bool"
      info={info}
      invalid={Boolean(invalidFields?.[key])}
      required={requiredFields?.has(key)}
      onChange={(v) => onChange(key, v)}
    />
  );

  return (
    <div className="space-y-4">
      <DossierSection title="Header / identifiers" icon={<FileText className="h-3.5 w-3.5" />}>
        <FieldGrid>
          {text("dealNumber", "Deal #")}
          {text("stockNumber", "Stock")}
          {text("custNumber", "Cust #")}
          {text("dmvFees", "DMV fees")}
          {text("reportNumber", "Report number", true)}
          {text("officeNumber", "Office / title-workz #", true)}
        </FieldGrid>
      </DossierSection>

      <DossierSection title="Vehicle & sale" icon={<Car className="h-3.5 w-3.5" />}>
        <FieldGrid>
          {text("dateSold", "Date sold")}
          {text("dateOperated", "Date operated")}
          {text("cost", "Cost")}
          {bool("nrmInd", "NRM / IND")}
          {text("temporaryLicensePlate", "Temporary license plate", true)}
          {text("make", "Make")}
          {text("yearModel", "Year")}
          {text("model", "Model")}
          {text("bodyType", "Body type")}
          {text("motivePower", "Motive power")}
          {text("numberOfAxles", "Number of axles")}
          {text("unladenWeight", "Unladen weight")}
          {text("vin", "VIN", true)}
          {text("motorcycleEngineNumber", "M/C engine / additional ID")}
          {text("lastRegisteredInStateOf", "Last registered in state of")}
          {text("yearRegistered", "Year registered")}
          {text("licensePlateNumber", "License plate number", true)}
          {text("gvwr", "GVWR (pickups only)")}
          {text("revivedJunkOrSalvageNumber", "Revived junk / salvage #")}
          {text("countyOfResidence", "County of residence")}
        </FieldGrid>
      </DossierSection>

      <DossierSection title="Sold to / purchaser" icon={<UserRound className="h-3.5 w-3.5" />}>
        <FieldGrid>
          {text("buyerFullName", "Sold to (buyer)")}
          {text("driverLicenseOrId", "Driver license / ID", true)}
          {text("coOwnerAndOr", "AND / OR")}
          {text("coOwnerLastName", "Last (2)")}
          {text("coOwnerFirstName", "First (2)")}
          {text("coOwnerMiddleName", "Middle (2)")}
          {text("coOwnerSuffix", "Suffix (2)")}
          {text("coOwnerDriverLicenseOrId", "Driver license / ID (2)", true)}
          {text("purchaserPhysicalAddress", "Business or residence address")}
          {text("purchaserAptSteNo", "Apt. / Ste. No.")}
          {text("purchaserCity", "City")}
          {text("purchaserState", "State")}
          {text("purchaserZip", "Zip code")}
          {text("purchaserMailingAddress", "Mailing address")}
          {text("purchaserMailingAptSteNo", "Apt. / Ste. No.")}
          {text("purchaserMailingCity", "City")}
          {text("purchaserMailingState", "State")}
          {text("purchaserMailingZip", "Zip code")}
        </FieldGrid>
      </DossierSection>

      <DossierSection title="Dealer" icon={<CalendarDays className="h-3.5 w-3.5" />}>
        <FieldGrid>
          {text("dealerName", "Dealer name")}
          {text("authorizedAgentName", "Authorized agent")}
          {text("dealerAddress", "Dealer address")}
          {text("dealerCity", "City")}
          {text("dealerState", "State")}
          {text("dealerZip", "Zip code")}
          {text("dealerNumber", "Dealer number", true)}
          {text("sellerPermitNumber", "Seller's permit number", true)}
          {text("salespersonNumber", "Salesperson's number", true)}
        </FieldGrid>
      </DossierSection>

      <DossierSection title="Signatures & lien" icon={<PenLine className="h-3.5 w-3.5" />}>
        <FieldGrid>
          {bool("purchaserSignaturePresent", "Purchaser signature present")}
          {text("purchaserSignatureName", "Purchaser signature name")}
          {text("authorizedAgentName", "Authorized agent signature name")}
          {text("lienholder", "Lienholder")}
        </FieldGrid>
      </DossierSection>

      <EvidenceSection evidence={f.evidence} />
    </div>
  );
}

function EvidenceSection({
  evidence,
}: {
  evidence: ApiDocumentEvidence[] | null | undefined;
}) {
  const items = evidence ?? [];
  if (items.length === 0) return null;

  return (
    <DossierSection title="Signatures & evidence" icon={<PenLine className="h-3.5 w-3.5" />}>
      <FieldGrid>
        {items.map((item) => {
          const url = resolveUploadUrl(item.imagePath);
          return (
            <div key={item.key || item.title || item.imagePath} className="min-w-0 space-y-2">
              <div className="text-[13px] font-bold tracking-[0.02em] text-foreground/90">
                {item.title || `${item.role} ${item.kind}`.trim()}
              </div>
              <div className="overflow-hidden rounded-md border border-border/60 bg-muted/30">
                {url ? (
                  <img
                    src={url}
                    alt={item.title || item.kind || "Evidence"}
                    className="mx-auto max-h-40 w-full object-contain bg-white p-2"
                  />
                ) : (
                  <div className="px-3 py-6 text-center text-[12px] text-muted-foreground">—</div>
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
      </FieldGrid>
    </DossierSection>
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
    mutationFn: (fields: ApiScanFields) => documentScansService.updateFields(id, fields),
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
  onSaveFields: (fields: ApiScanFields) => Promise<boolean>;
}) {
  const navigate = useNavigate();
  const type = scan.documentType;
  const [showOcr, setShowOcr] = useState(false);
  const [editing, setEditing] = useState(startEditing);
  const [fieldErrors, setFieldErrors] = useState<ScanFieldErrors>({});
  const [draft397, setDraft397] = useState(() => cloneOf<ApiReg397Fields>(scan.fields));
  const [draft51, setDraft51] = useState(() => cloneOf<ApiReg51Fields>(scan.reg51Fields));
  const [draft227, setDraft227] = useState(() => cloneOf<ApiReg227Fields>(scan.reg227Fields));
  const [draft262, setDraft262] = useState(() => cloneOf<ApiReg262Fields>(scan.reg262Fields));
  const [draft156, setDraft156] = useState(() => cloneOf<ApiReg156Fields>(scan.reg156Fields));
  const [draft343, setDraft343] = useState(() => cloneOf<ApiReg343Fields>(scan.reg343Fields));
  const fileUrl = resolveUploadUrl(scan.filePath);
  const isManual = scan.status === "Manual";
  const requiredFields = getScanRequiredFieldKeys(type, { isManual });

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const focusInvalidField = (key: string) => {
    if (typeof document === "undefined") return;
    requestAnimationFrame(() => {
      const el =
        (document.querySelector(`[name="${key}"]`) as HTMLElement | null) ??
        (document.querySelector(`[data-field="${key}"]`) as HTMLElement | null);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      try {
        el?.focus({ preventScroll: true });
      } catch {
        /* ignore */
      }
    });
  };

  useEffect(() => {
    setEditing(startEditing);
  }, [startEditing]);

  useEffect(() => {
    if (!editing) {
      setDraft397(cloneOf(scan.fields));
      setDraft51(cloneOf(scan.reg51Fields));
      setDraft227(cloneOf(scan.reg227Fields));
      setDraft262(cloneOf(scan.reg262Fields));
      setDraft156(cloneOf(scan.reg156Fields));
      setDraft343(cloneOf(scan.reg343Fields));
    }
  }, [
    scan.fields,
    scan.reg51Fields,
    scan.reg227Fields,
    scan.reg262Fields,
    scan.reg156Fields,
    scan.reg343Fields,
    editing,
  ]);

  const setEditMode = (next: boolean) => {
    setEditing(next);
    if (!next) setFieldErrors({});
    void navigate({
      to: "/scans/$id",
      params: { id: scanId },
      search: next ? { mode: "edit" } : {},
      replace: true,
    });
  };

  const resetDrafts = () => {
    setDraft397(cloneOf(scan.fields));
    setDraft51(cloneOf(scan.reg51Fields));
    setDraft227(cloneOf(scan.reg227Fields));
    setDraft262(cloneOf(scan.reg262Fields));
    setDraft156(cloneOf(scan.reg156Fields));
    setDraft343(cloneOf(scan.reg343Fields));
    setFieldErrors({});
  };

  const openEdit = () => {
    resetDrafts();
    setEditMode(true);
  };

  const exitEdit = () => {
    resetDrafts();
    setEditMode(false);
  };

  const currentDraft = (): ApiScanFields => {
    switch (type) {
      case DOCUMENT_SCAN_TYPES.REG_51:
        return draft51;
      case DOCUMENT_SCAN_TYPES.REG_227:
        return draft227;
      case DOCUMENT_SCAN_TYPES.REG_262:
        return draft262;
      case DOCUMENT_SCAN_TYPES.REG_156:
        return draft156;
      case DOCUMENT_SCAN_TYPES.REG_343:
        return draft343;
      default:
        return draft397;
    }
  };

  const handleSave = async () => {
    const draft = currentDraft();
    const result = validateScanFields(type, draft, { isManual });
    if (!result.ok) {
      setFieldErrors(result.fieldErrors);
      toast.error(result.message, { id: "form-validation" });
      const first = firstScanErrorField(result.fieldErrors);
      if (first) focusInvalidField(first);
      return;
    }
    setFieldErrors({});
    const ok = await onSaveFields(draft);
    if (ok) setEditMode(false);
  };

  const buyerName = heroBuyer(scan);
  const vin = heroVin(scan);
  const tempPlate = heroPlate(scan);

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
                <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-white">
                  Page {scan.sourcePageStart}
                  {scan.sourcePageEnd !== scan.sourcePageStart ? `–${scan.sourcePageEnd}` : ""}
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
                  {fileUrl ? (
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
                  ) : null}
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
                {dash(buyerName || scan.customerName)}
              </div>
            </div>
            <span className="mx-3 hidden h-4 w-px bg-white/25 sm:inline-block" aria-hidden />
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/55">
                VIN
              </div>
              <div className="font-mono text-[13px] text-white/90">{dash(vin)}</div>
            </div>
            <span className="mx-3 hidden h-4 w-px bg-white/25 sm:inline-block" aria-hidden />
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/55">
                Plate
              </div>
              <div className="font-mono text-[13px] text-white/90">{dash(tempPlate)}</div>
            </div>
          </div>
        </div>
      </section>

      {showOcr && scan.rawOcrText ? (
        <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-xl border border-border/70 bg-muted/40 p-3 text-[11px] leading-relaxed text-muted-foreground">
          {scan.rawOcrText}
        </pre>
      ) : null}

      {type === DOCUMENT_SCAN_TYPES.REG_51 ? (
        <Reg51FieldsView
          fields={editing ? draft51 : scan.reg51Fields}
          editing={editing}
          invalidFields={fieldErrors}
          requiredFields={requiredFields}
          onChange={(key, value) => {
            clearFieldError(key);
            setDraft51((prev) => ({ ...prev, [key]: value }));
          }}
        />
      ) : type === DOCUMENT_SCAN_TYPES.REG_227 ? (
        <Reg227FieldsView
          fields={editing ? draft227 : scan.reg227Fields}
          editing={editing}
          invalidFields={fieldErrors}
          requiredFields={requiredFields}
          onChange={(key, value) => {
            clearFieldError(key);
            setDraft227((prev) => ({ ...prev, [key]: value }));
          }}
        />
      ) : type === DOCUMENT_SCAN_TYPES.REG_262 ? (
        <Reg262FieldsView
          fields={editing ? draft262 : scan.reg262Fields}
          editing={editing}
          invalidFields={fieldErrors}
          requiredFields={requiredFields}
          onChange={(key, value) => {
            clearFieldError(key);
            setDraft262((prev) => ({ ...prev, [key]: value }));
          }}
        />
      ) : type === DOCUMENT_SCAN_TYPES.REG_156 ? (
        <Reg156FieldsView
          fields={editing ? draft156 : scan.reg156Fields}
          editing={editing}
          invalidFields={fieldErrors}
          requiredFields={requiredFields}
          onChange={(key, value) => {
            clearFieldError(key);
            setDraft156((prev) => ({ ...prev, [key]: value }));
          }}
        />
      ) : type === DOCUMENT_SCAN_TYPES.REG_343 ? (
        <Reg343FieldsView
          fields={editing ? draft343 : scan.reg343Fields}
          editing={editing}
          invalidFields={fieldErrors}
          requiredFields={requiredFields}
          onChange={(key, value) => {
            clearFieldError(key);
            setDraft343((prev) => ({ ...prev, [key]: value }));
          }}
        />
      ) : (
        <FieldsView
          fields={editing ? draft397 : scan.fields}
          editing={editing}
          invalidFields={fieldErrors}
          requiredFields={requiredFields}
          onChange={(key, value) => {
            clearFieldError(key);
            setDraft397((prev) => ({ ...prev, [key]: value }));
          }}
        />
      )}
    </div>
  );
}
