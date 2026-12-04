import { Link, useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Calendar,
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
import { AppTooltip } from "@/components/AppTooltip";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Can, RequirePermission, usePermission } from "@/components/Permission";
import { scanModuleConfig as cfg } from "@/lib/scan-module";
import {
  DOCUMENT_SCAN_TYPES,
  documentScansService,
  getDocumentScanDisplayLabel,
  getDocumentScanReferenceNumber,
  resolveUploadUrl,
  type ApiDocumentEvidence,
  type ApiDocumentScan,
  type ApiReg156Fields,
  type ApiReg227Fields,
  type ApiReg227LegalOwnerEntry,
  type ApiReg262Fields,
  type ApiReg343CertifierEntry,
  type ApiReg343CoOwnerEntry,
  type ApiReg343Fields,
  type ApiReg397Fields,
  type ApiReg397PurchaserAddressEntry,
  type ApiReg51Fields,
  type ApiScanFields,
} from "@/lib/api/services/document-scans";
import {
  Reg156FieldsView,
  Reg227FieldsView,
  Reg262FieldsView,
  Reg343FieldsView,
} from "@/components/scans/ScanExtraFormViews";
import {
  formatDateDisplay,
  sanitizeNumericInput,
  toDateInputValue,
  type ScanFieldKind,
} from "@/components/scans/ScanTypedFields";
import { notifyApiError, type ApiError } from "@/lib/api/axios";
import {
  firstScanErrorField,
  getScanRequiredFieldKeys,
  parseScanApiFieldErrors,
  validateScanFields,
  type ScanFieldErrors,
} from "@/lib/scan-form-validation";
import {
  hydrateReg227Fields,
  prepareReg227PutPayload,
} from "@/lib/reg227-fields";
import {
  hydrateReg343Fields,
  prepareReg343PutPayload,
} from "@/lib/reg343-fields";
import {
  emptyReg397PurchaserAddressEntry,
  ensureReg397PurchaserAddresses,
  hydrateReg397Fields,
  prepareReg397PutPayload,
} from "@/lib/reg397-fields";
import { cn } from "@/lib/utils";

type Reg397FieldKey = keyof ApiReg397Fields;
type Reg51FieldKey = keyof ApiReg51Fields;
type Reg397ChangeValue =
  | string
  | boolean
  | null
  | ApiReg397PurchaserAddressEntry[];

function dash(value: string | boolean | null | undefined) {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  const trimmed = value?.trim();
  return trimmed ? trimmed : "—";
}

function cloneOf<T extends object>(fields: T | null | undefined): T {
  return structuredClone(fields ?? ({} as T));
}

function cloneReg227(fields: ApiReg227Fields | null | undefined): ApiReg227Fields {
  return hydrateReg227Fields(cloneOf(fields));
}

function cloneReg343(fields: ApiReg343Fields | null | undefined): ApiReg343Fields {
  return hydrateReg343Fields(cloneOf(fields));
}

function cloneReg397(fields: ApiReg397Fields | null | undefined): ApiReg397Fields {
  return hydrateReg397Fields(cloneOf(fields));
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
  numberMode = "decimal",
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
  kind?: ScanFieldKind;
  numberMode?: "int" | "decimal";
  info?: string;
  className?: string;
  invalid?: boolean;
  required?: boolean;
  fieldKey?: string;
  onChange?: (value: string | boolean | null) => void;
}) {
  const showRequired = editing && required;
  const dateInputRef = useRef<HTMLInputElement | null>(null);
  const inputClass = cn(
    mono && "font-mono text-xs",
    invalid && "border-destructive focus-visible:ring-destructive",
  );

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
        ) : kind === "date" ? (
          <div className="relative">
            <Input
              ref={dateInputRef}
              type="date"
              name={fieldKey}
              value={toDateInputValue(typeof value === "string" ? value : null)}
              aria-invalid={invalid || undefined}
              aria-required={showRequired || undefined}
              className={cn(
                inputClass,
                "pr-10 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0",
              )}
              onChange={(e) => onChange?.(e.target.value || null)}
            />
            <AppTooltip content="Select date" asChild>
              <button
                type="button"
                tabIndex={-1}
                aria-label="Select date"
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-accent/10 hover:text-foreground"
                onClick={() => {
                  const el = dateInputRef.current;
                  if (!el) return;
                  try {
                    el.showPicker?.();
                  } catch {
                    el.focus();
                    el.click();
                  }
                }}
              >
                <Calendar className="h-4 w-4" />
              </button>
            </AppTooltip>
          </div>
        ) : kind === "number" ? (
          <Input
            name={fieldKey}
            inputMode={numberMode === "int" ? "numeric" : "decimal"}
            value={typeof value === "string" ? value : value == null ? "" : String(value)}
            aria-invalid={invalid || undefined}
            aria-required={showRequired || undefined}
            className={inputClass}
            onChange={(e) => onChange?.(sanitizeNumericInput(e.target.value, numberMode))}
          />
        ) : (
          <Input
            name={fieldKey}
            value={typeof value === "string" ? value : value == null ? "" : String(value)}
            aria-invalid={invalid || undefined}
            aria-required={showRequired || undefined}
            className={inputClass}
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
          {kind === "date"
            ? formatDateDisplay(typeof value === "string" ? value : null)
            : dash(value)}
        </div>
      )}
    </div>
  );
}

function CheckboxField({
  label,
  checked,
  editing = false,
  info,
  className,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  editing?: boolean;
  info?: string;
  className?: string;
  onCheckedChange?: (checked: boolean) => void;
}) {
  return (
    <div className={cn("min-w-0 space-y-1", className)}>
      {/* Match Field label row so the checkbox aligns with neighboring inputs. */}
      <div
        className="flex items-center gap-1.5 text-[13px] font-bold tracking-[0.02em] invisible select-none"
        aria-hidden
      >
        <span>&nbsp;</span>
      </div>
      <label
        className={cn(
          "flex min-w-0 items-center gap-2.5",
          editing && "h-9",
        )}
      >
        <Checkbox
          checked={checked}
          disabled={!editing}
          className={cn(!editing && "disabled:cursor-default disabled:opacity-100")}
          onCheckedChange={(next) => {
            if (!editing) return;
            onCheckedChange?.(next === true);
          }}
        />
        <span className="text-[13px] font-medium leading-snug text-foreground/90">
          {label}
          {info ? <FormFieldHint description={info} /> : null}
        </span>
      </label>
    </div>
  );
}

function parseCoOwnerAndOr(value: string | null | undefined): { and: boolean; or: boolean } {
  const raw = value?.trim() ?? "";
  if (!raw) return { and: false, or: false };
  const upper = raw.toUpperCase();
  return {
    and: /\bAND\b/.test(upper),
    or: /\bOR\b/.test(upper),
  };
}

function serializeCoOwnerAndOr(and: boolean, or: boolean): string | null {
  if (and && or) return "AND / OR";
  if (and) return "AND";
  if (or) return "OR";
  return null;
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

function Reg397PurchaserAddressList({
  entries,
  editing,
  onChange,
}: {
  entries: ApiReg397PurchaserAddressEntry[];
  editing: boolean;
  onChange: (next: ApiReg397PurchaserAddressEntry[]) => void;
}) {
  const updateEntry = (
    index: number,
    key: keyof ApiReg397PurchaserAddressEntry,
    value: string | boolean | null,
  ) => {
    onChange(entries.map((entry, i) => (i === index ? { ...entry, [key]: value } : entry)));
  };

  return (
    <div className="col-span-full space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-[13px] font-semibold tracking-[0.04em] text-foreground/90">
          Business / residence addresses
        </h4>
        {editing ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange([...entries, emptyReg397PurchaserAddressEntry()])}
          >
            Add Address
          </Button>
        ) : null}
      </div>
      {!editing && entries.length === 0 ? (
        <div className="text-[12px] text-muted-foreground">—</div>
      ) : null}
      {entries.map((entry, index) => (
        <div
          key={`purchaser-address-${index}`}
          className="space-y-3 rounded-lg border border-border/60 bg-muted/20 p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Address {index + 1}
            </div>
            {editing && entries.length > 1 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-muted-foreground"
                onClick={() => onChange(entries.filter((_, i) => i !== index))}
              >
                Remove
              </Button>
            ) : null}
          </div>
          <FieldGrid>
            <CheckboxField
              label="Business"
              checked={entry.businessSelected === true}
              editing={editing}
              onCheckedChange={(checked) => updateEntry(index, "businessSelected", checked)}
            />
            <CheckboxField
              label="Residence"
              checked={entry.residenceSelected === true}
              editing={editing}
              onCheckedChange={(checked) => updateEntry(index, "residenceSelected", checked)}
            />
            <Field
              label="Address"
              value={entry.address}
              editing={editing}
              className="sm:col-span-2 md:col-span-3"
              onChange={(v) =>
                updateEntry(index, "address", typeof v === "string" ? v : v == null ? null : String(v))
              }
            />
            <Field
              label="Apt. / Ste. No."
              value={entry.aptSteNo}
              editing={editing}
              onChange={(v) =>
                updateEntry(
                  index,
                  "aptSteNo",
                  typeof v === "string" ? v : v == null ? null : String(v),
                )
              }
            />
            <Field
              label="City"
              value={entry.city}
              editing={editing}
              onChange={(v) =>
                updateEntry(index, "city", typeof v === "string" ? v : v == null ? null : String(v))
              }
            />
            <Field
              label="State"
              value={entry.state}
              editing={editing}
              onChange={(v) =>
                updateEntry(index, "state", typeof v === "string" ? v : v == null ? null : String(v))
              }
            />
            <Field
              label="Zip code"
              value={entry.zip}
              editing={editing}
              onChange={(v) =>
                updateEntry(index, "zip", typeof v === "string" ? v : v == null ? null : String(v))
              }
            />
          </FieldGrid>
        </div>
      ))}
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
  onChange: (key: Reg397FieldKey, value: Reg397ChangeValue) => void;
  invalidFields?: Record<string, string>;
  requiredFields?: ReadonlySet<string>;
}) {
  const f = fields ?? ({} as ApiReg397Fields);
  const text = (
    key: Reg397FieldKey,
    label: string,
    mono = false,
    info?: string,
    kind: ScanFieldKind = "text",
    numberMode: "int" | "decimal" = "decimal",
  ) => (
    <Field
      fieldKey={key}
      label={label}
      value={f[key] as string | null | undefined}
      mono={mono}
      editing={editing}
      kind={kind}
      numberMode={numberMode}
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
  const check = (key: Reg397FieldKey, label: string, info?: string) => (
    <CheckboxField
      label={label}
      checked={(f[key] as boolean | null | undefined) === true}
      editing={editing}
      info={info}
      onCheckedChange={(checked) => onChange(key, checked)}
    />
  );
  const setForHireYesNo = (side: "yes" | "no", checked: boolean) => {
    if (side === "yes") {
      onChange("passengerVehicleForHire", checked ? true : null);
      onChange("passengerVehicleForHireNo", checked ? false : null);
      return;
    }
    onChange("passengerVehicleForHireNo", checked ? true : null);
    onChange("passengerVehicleForHire", checked ? false : null);
  };
  const andOr = parseCoOwnerAndOr(f.coOwnerAndOr);
  const addressEntries = editing
    ? ensureReg397PurchaserAddresses(f)
    : (f.purchaserAddresses ?? []);

  return (
    <div className="space-y-4">
      <DossierSection title="Vehicle & sale dates" icon={<Car className="h-3.5 w-3.5" />}>
        <FieldGrid>
          {text("dateFirstSoldAsNew", "Date first sold as new", false, undefined, "date")}
          {text("dateFirstOperated", "Date first operated", false, undefined, "date")}
          {text("temporaryLicensePlate", "Temporary license plate", true)}
          {bool("nrmInd", "NRM / IND")}
          {text("make", "Make")}
          {text("yearModel", "Year", false, undefined, "number", "int")}
          {text("model", "Model")}
          {text("bodyType", "Body type")}
          {text("motivePower", "Motive power")}
          {text("numberOfAxles", "Number of axles", false, undefined, "number", "int")}
          {text("unladenWeight", "Unladen weight", false, undefined, "number")}
          {text("vin", "VIN", true)}
          {text("motorcycleEngineNumber", "M/C engine / additional ID")}
          {text("ohvMcDealersOnly", "OHV / MC dealers only")}
          {check("ohvOnHighwaySelected", "On-Highway")}
          {check("ohvOffHighwaySelected", "Off-Highway")}
          {text("lengthInches", "Length in inches", false, undefined, "number")}
          {text("widthInches", "Width in inches", false, undefined, "number")}
          {text("gvwr", "GVWR (pickups only)", false, undefined, "number")}
          {text("countyOfResidence", "County of residence")}
        </FieldGrid>
      </DossierSection>

      <DossierSection title="Sold to / owner" icon={<UserRound className="h-3.5 w-3.5" />}>
        <div className="space-y-4">
          <FieldGrid>
            {text("buyerFullName", "Buyer full name")}
            <CheckboxField
              label="AND"
              checked={andOr.and}
              editing={editing}
              onCheckedChange={(checked) =>
                onChange("coOwnerAndOr", serializeCoOwnerAndOr(checked, andOr.or))
              }
            />
            <CheckboxField
              label="OR"
              checked={andOr.or}
              editing={editing}
              onCheckedChange={(checked) =>
                onChange("coOwnerAndOr", serializeCoOwnerAndOr(andOr.and, checked))
              }
            />
            {text("equipmentNumber", "Equipment number")}
            {text("driverLicenseOrId", "Driver license / ID", true)}
            {text("driverLicenseState", "DL state")}
          </FieldGrid>

          <Reg397PurchaserAddressList
            entries={addressEntries}
            editing={editing}
            onChange={(next) => onChange("purchaserAddresses", next)}
          />

          <FieldGrid>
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
          </FieldGrid>

          <div className="space-y-2">
            <p className="text-[13px] font-medium leading-snug text-foreground/90">
              Passenger vehicle for hire?
              <FormFieldHint description="Passenger vehicle used for hire / transport service?" />
            </p>
            <div className="flex flex-wrap gap-4">
              <CheckboxField
                label="Yes"
                checked={f.passengerVehicleForHire === true}
                editing={editing}
                onCheckedChange={(checked) => setForHireYesNo("yes", checked)}
              />
              <CheckboxField
                label="No"
                checked={f.passengerVehicleForHireNo === true}
                editing={editing}
                onCheckedChange={(checked) => setForHireYesNo("no", checked)}
              />
            </div>
          </div>

          <FieldGrid>
            {text("lienholderOrLegalOwner", "Lienholder / legal owner")}
            {text("lienholderAddress", "Lienholder address")}
            {text("electronicLienholderId", "Electronic lienholder ID", true)}
            {text("soldToDate", "Sold-to date", false, undefined, "date")}
            {bool("buyerSignaturePresent", "Buyer signature present")}
          </FieldGrid>
        </div>
      </DossierSection>

      <DossierSection title="Certificate of cost" icon={<CalendarDays className="h-3.5 w-3.5" />}>
        <FieldGrid>
          {check("costCompleteVehicleSelected", "A — Complete vehicle")}
          {check("costChassisOnlySelected", "A — Chassis only")}
          {check("costCabAndChassisSelected", "A — Cab and chassis")}
          {check(
            "costLineBSelected",
            "B — Trailer coach",
            "B — Trailer coach (permanently attached items)",
          )}
          {text("costLineBDescription", "B — Description")}
          {text("datePurchasedAcquired", "Date purchased / acquired", false, undefined, "date")}
          {text("costAmount", "Cost amount", false, undefined, "number")}
        </FieldGrid>
      </DossierSection>

      <DossierSection title="Odometer disclosure" icon={<Gauge className="h-3.5 w-3.5" />}>
        <FieldGrid>
          {text("odometerReading", "Odometer reading", false, undefined, "number")}
          {check("odometerNotActualMileage", "Not the actual mileage")}
          {check("odometerExceedsMechanicalLimits", "Exceeds the odometer mechanical limits")}
          {check("odometerUponPurchaseInCalifornia", "CA")}
          {text("dealerNumber", "Dealer number")}
          {text("sellerPermitNumber", "Seller's permit number")}
          {text("odometerDate", "Date", false, undefined, "date")}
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
  const text = (
    key: Reg51FieldKey,
    label: string,
    mono = false,
    info?: string,
    kind: ScanFieldKind = "text",
    numberMode: "int" | "decimal" = "decimal",
  ) => (
    <Field
      fieldKey={key}
      label={label}
      value={f[key] as string | null | undefined}
      mono={mono}
      editing={editing}
      kind={kind}
      numberMode={numberMode}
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
  const andOr = parseCoOwnerAndOr(f.coOwnerAndOr);

  return (
    <div className="space-y-4">
      <DossierSection title="Header / identifiers" icon={<FileText className="h-3.5 w-3.5" />}>
        <FieldGrid>
          {text("dealNumber", "Deal #")}
          {text("stockNumber", "Stock")}
          {text("custNumber", "Cust #")}
          {text("dmvFees", "DMV fees", false, undefined, "number")}
          {text("reportNumber", "Report number", true)}
          {text("officeNumber", "Office / title-workz #", true)}
        </FieldGrid>
      </DossierSection>

      <DossierSection title="Vehicle & sale" icon={<Car className="h-3.5 w-3.5" />}>
        <FieldGrid>
          {text("dateSold", "Date sold", false, undefined, "date")}
          {text("dateOperated", "Date operated", false, undefined, "date")}
          {text("cost", "Cost", false, undefined, "number")}
          {text("nrmInd", "NRM / IND")}
          {text("temporaryLicensePlate", "Temporary license plate", true)}
          {text("make", "Make")}
          {text("yearModel", "Year", false, undefined, "number", "int")}
          {text("model", "Model")}
          {text("bodyType", "Body type")}
          {text("motivePower", "Motive power")}
          {text("numberOfAxles", "Number of axles", false, undefined, "number", "int")}
          {text("unladenWeight", "Unladen weight", false, undefined, "number")}
          {text("vin", "VIN", true)}
          {text("motorcycleEngineNumber", "M/C engine / additional ID")}
          {text("lastRegisteredInStateOf", "Last registered in state of")}
          {text("yearRegistered", "Year registered", false, undefined, "number", "int")}
          {text("licensePlateNumber", "License plate number", true)}
          {text("gvwr", "GVWR (pickups only)", false, undefined, "number")}
          {text("revivedJunkOrSalvageNumber", "Revived junk / salvage #")}
          {text("countyOfResidence", "County of residence")}
        </FieldGrid>
      </DossierSection>

      <DossierSection title="Sold to / purchaser" icon={<UserRound className="h-3.5 w-3.5" />}>
        <FieldGrid>
          {text("buyerFullName", "Sold to (buyer)")}
          {text("driverLicenseOrId", "Driver license / ID", true)}
          <CheckboxField
            label="AND"
            checked={andOr.and}
            editing={editing}
            onCheckedChange={(checked) =>
              onChange("coOwnerAndOr", serializeCoOwnerAndOr(checked, andOr.or))
            }
          />
          <CheckboxField
            label="OR"
            checked={andOr.or}
            editing={editing}
            onCheckedChange={(checked) =>
              onChange("coOwnerAndOr", serializeCoOwnerAndOr(andOr.and, checked))
            }
          />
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
                return { ok: true as const };
              } catch (err) {
                const fieldErrors = parseScanApiFieldErrors(err);
                if (Object.keys(fieldErrors).length === 0) {
                  notifyApiError(err, "Failed to save scan fields");
                }
                return { ok: false as const, fieldErrors };
              }
            }}
          />
        )}
      </div>
    </RequirePermission>
  );
}

export type ScanSaveFieldsResult =
  | { ok: true }
  | { ok: false; fieldErrors?: ScanFieldErrors };

/** Build a client-only stub used by Create manually before the first Save. */
export function buildEmptyManualScan(opts: {
  documentType: string;
  customerId?: string;
  customerName?: string | null;
  customerNumber?: string | null;
}): ApiDocumentScan {
  const documentType = opts.documentType;
  return {
    id: "",
    documentType,
    documentTypeLabel: getDocumentScanDisplayLabel(documentType),
    referenceNumber: null,
    status: "Manual",
    originalFileName: "",
    filePath: "",
    previewImagePath: null,
    sourcePageStart: 0,
    sourcePageEnd: 0,
    sourcePageCount: 0,
    vin: null,
    buyerName: null,
    make: null,
    modelYear: null,
    customerId: opts.customerId ?? null,
    customerName: opts.customerName ?? null,
    customerNumber: opts.customerNumber ?? null,
    extractionNotes: null,
    rawOcrText: null,
    fields: null,
    reg51Fields: null,
    reg227Fields: null,
    reg262Fields: null,
    reg156Fields: null,
    reg343Fields: null,
    createdDate: new Date().toISOString(),
    editDate: null,
  };
}

export function ScanDetailBody({
  scan,
  scanId,
  startEditing,
  rescanning,
  saving,
  isNew = false,
  onRescan,
  onSaveFields,
  onDiscardNew,
}: {
  scan: ApiDocumentScan;
  scanId: string;
  startEditing: boolean;
  rescanning: boolean;
  saving: boolean;
  /** True for Create manually before the scan exists on the server. */
  isNew?: boolean;
  onRescan: () => Promise<void>;
  onSaveFields: (fields: ApiScanFields) => Promise<ScanSaveFieldsResult>;
  onDiscardNew?: () => void;
}) {
  const navigate = useNavigate();
  const type = scan.documentType;
  const [showOcr, setShowOcr] = useState(false);
  const [editing, setEditing] = useState(startEditing);
  const [fieldErrors, setFieldErrors] = useState<ScanFieldErrors>({});
  const [draft397, setDraft397] = useState(() => cloneReg397(scan.fields));
  const [draft51, setDraft51] = useState(() => cloneOf<ApiReg51Fields>(scan.reg51Fields));
  const [draft227, setDraft227] = useState(() => cloneReg227(scan.reg227Fields));
  const [draft262, setDraft262] = useState(() => cloneOf<ApiReg262Fields>(scan.reg262Fields));
  const [draft156, setDraft156] = useState(() => cloneOf<ApiReg156Fields>(scan.reg156Fields));
  const [draft343, setDraft343] = useState(() => cloneReg343(scan.reg343Fields));
  const fileUrl = resolveUploadUrl(scan.filePath);
  const isManual = scan.status === "Manual";
  const requiredFields = getScanRequiredFieldKeys(type, { isManual });
  const view397 = hydrateReg397Fields(scan.fields);
  const view227 = hydrateReg227Fields(cloneOf(scan.reg227Fields));
  const view343 = hydrateReg343Fields(scan.reg343Fields);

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
      setDraft397(cloneReg397(scan.fields));
      setDraft51(cloneOf(scan.reg51Fields));
      setDraft227(cloneReg227(scan.reg227Fields));
      setDraft262(cloneOf(scan.reg262Fields));
      setDraft156(cloneOf(scan.reg156Fields));
      setDraft343(cloneReg343(scan.reg343Fields));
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
    if (isNew) return;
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
    setDraft397(cloneReg397(scan.fields));
    setDraft51(cloneOf(scan.reg51Fields));
    setDraft227(cloneReg227(scan.reg227Fields));
    setDraft262(cloneOf(scan.reg262Fields));
    setDraft156(cloneOf(scan.reg156Fields));
    setDraft343(cloneReg343(scan.reg343Fields));
    setFieldErrors({});
  };

  const openEdit = () => {
    resetDrafts();
    setEditMode(true);
  };

  const exitEdit = () => {
    if (isNew) {
      onDiscardNew?.();
      return;
    }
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
    const payload =
      type === DOCUMENT_SCAN_TYPES.REG_343
        ? prepareReg343PutPayload(draft as ApiReg343Fields)
        : type === DOCUMENT_SCAN_TYPES.REG_227
          ? prepareReg227PutPayload(draft as ApiReg227Fields)
          : type === DOCUMENT_SCAN_TYPES.REG_397
            ? prepareReg397PutPayload(draft as ApiReg397Fields)
            : draft;
    const saveResult = await onSaveFields(payload);
    if (saveResult.ok) {
      if (!isNew) setEditMode(false);
      return;
    }
    const apiFieldErrors = saveResult.fieldErrors ?? {};
    if (Object.keys(apiFieldErrors).length > 0) {
      setFieldErrors(apiFieldErrors);
      const firstMessage =
        Object.values(apiFieldErrors)[0] ||
        "Please fix the highlighted fields before saving.";
      toast.error(firstMessage, { id: "form-validation" });
      const first = firstScanErrorField(apiFieldErrors);
      if (first) focusInvalidField(first);
    }
  };

  const buyerName = heroBuyer(scan);
  const vin = heroVin(scan);
  const tempPlate = heroPlate(scan);
  const formTitle = getDocumentScanDisplayLabel(type, scan.documentTypeLabel);
  const referenceNumber = getDocumentScanReferenceNumber(scan);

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
                  {formTitle}
                </h1>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <span className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-white">
                  {isNew ? "Unsaved" : scan.status}
                </span>
                <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-white">
                  {referenceNumber}
                </span>
                {!isNew && scan.sourcePageStart > 0 ? (
                  <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-white">
                    Page {scan.sourcePageStart}
                    {scan.sourcePageEnd !== scan.sourcePageStart
                      ? `–${scan.sourcePageEnd}`
                      : ""}
                  </span>
                ) : null}
                {editing ? (
                  <span className="inline-flex items-center rounded-full border border-amber-300/80 bg-amber-300 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-950">
                    {isNew ? "New form" : "Editing"}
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
                  {!isNew && fileUrl ? (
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
              {!isNew && fileUrl ? (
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
              {!isNew && scan.rawOcrText ? (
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
          fields={editing ? draft227 : view227}
          editing={editing}
          invalidFields={fieldErrors}
          requiredFields={requiredFields}
          onChange={(key, value) => {
            clearFieldError(key);
            setDraft227((prev) => {
              if (key === "legalOwners") {
                return { ...prev, legalOwners: value as ApiReg227LegalOwnerEntry[] };
              }
              return {
                ...prev,
                [key]: value as string | boolean | null,
              };
            });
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
          fields={editing ? draft343 : view343}
          editing={editing}
          invalidFields={fieldErrors}
          requiredFields={requiredFields}
          onChange={(key, value) => {
            clearFieldError(key);
            setDraft343((prev) => {
              if (key === "coOwners") {
                return { ...prev, coOwners: value as ApiReg343CoOwnerEntry[] };
              }
              if (key === "coOwnerCertifiers") {
                return {
                  ...prev,
                  coOwnerCertifiers: value as ApiReg343CertifierEntry[],
                };
              }
              return {
                ...prev,
                [key]: value as string | boolean | null,
              };
            });
          }}
          onPatch={(patch) => {
            for (const key of Object.keys(patch)) clearFieldError(key);
            setDraft343((prev) => ({ ...prev, ...patch }));
          }}
        />
      ) : (
        <FieldsView
          fields={editing ? draft397 : view397}
          editing={editing}
          invalidFields={fieldErrors}
          requiredFields={requiredFields}
          onChange={(key, value) => {
            clearFieldError(key);
            setDraft397((prev) => {
              if (key === "purchaserAddresses") {
                return {
                  ...prev,
                  purchaserAddresses: value as ApiReg397PurchaserAddressEntry[],
                };
              }
              return {
                ...prev,
                [key]: value as string | boolean | null,
              };
            });
          }}
        />
      )}
    </div>
  );
}
