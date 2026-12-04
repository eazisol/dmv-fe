import { useRef, type ReactNode } from "react";
import {
  Calendar,
  CalendarDays,
  Car,
  FileText,
  Gauge,
  PenLine,
  UserRound,
} from "lucide-react";
import { FormFieldHint } from "@/components/form/FormFieldLabel";
import { AppTooltip } from "@/components/AppTooltip";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  resolveUploadUrl,
  type ApiDocumentEvidence,
} from "@/lib/api/services/document-scans";
import { cn } from "@/lib/utils";

export function dash(value: string | boolean | null | undefined) {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  const trimmed = value?.trim();
  return trimmed ? trimmed : "—";
}

function coalesceText(
  primary: string | boolean | null | undefined,
  fallback: string | boolean | null | undefined,
) {
  if (typeof primary === "string" && primary.trim()) return primary;
  if (typeof fallback === "string" && fallback.trim()) return fallback;
  if (typeof primary === "boolean") return primary;
  return (primary as string | null | undefined) ?? null;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const US_DATE = /^\d{1,2}\/\d{1,2}\/\d{2,4}$/;

/** Normalize stored date strings to `YYYY-MM-DD` for native date inputs. */
export function toDateInputValue(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return "";
  if (ISO_DATE.test(trimmed)) {
    const d = new Date(`${trimmed}T00:00:00`);
    return Number.isNaN(d.getTime()) ? "" : trimmed;
  }
  if (US_DATE.test(trimmed)) {
    const [m, day, y] = trimmed.split("/").map((p) => Number(p));
    const year = y < 100 ? 2000 + y : y;
    const d = new Date(year, m - 1, day);
    if (Number.isNaN(d.getTime())) return "";
    if (d.getMonth() !== m - 1 || d.getDate() !== day) return "";
    const mm = String(m).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    return `${year}-${mm}-${dd}`;
  }
  return "";
}

export function formatDateDisplay(value: string | null | undefined): string {
  const iso = toDateInputValue(value);
  if (!iso) return dash(value);
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dash(value);
  return d.toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });
}

/** Keep digits; optionally one decimal point (money/weight). */
export function sanitizeNumericInput(
  raw: string,
  mode: "int" | "decimal" = "decimal",
): string {
  if (!raw) return "";
  let cleaned = raw.replace(/[^\d.]/g, "");
  if (mode === "int") return cleaned.replace(/\./g, "");
  const firstDot = cleaned.indexOf(".");
  if (firstDot === -1) return cleaned;
  return (
    cleaned.slice(0, firstDot + 1) + cleaned.slice(firstDot + 1).replace(/\./g, "")
  );
}

export type ScanFieldKind = "text" | "bool" | "date" | "number";

export function ScanField({
  label,
  value,
  mono = false,
  editing = false,
  kind = "text",
  numberMode = "decimal",
  info,
  wide = false,
  /** Checkbox-only clusters (no neighboring labeled inputs). */
  compact = false,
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
  /** For kind="number": integers only vs decimal/money. */
  numberMode?: "int" | "decimal";
  info?: string;
  wide?: boolean;
  /** When true, skip label-row spacer (checkbox-only rows / Yes-No groups). */
  compact?: boolean;
  className?: string;
  invalid?: boolean;
  required?: boolean;
  fieldKey?: string;
  onChange?: (value: string | boolean | null) => void;
}) {
  const showRequired = editing && required;
  const requiredMark = showRequired ? (
    <span className="ml-0.5 text-destructive" aria-hidden>
      *
    </span>
  ) : null;
  const dateInputRef = useRef<HTMLInputElement | null>(null);

  if (kind === "bool") {
    const checked = value === true;
    const control = (
      <label
        className={cn(
          "flex min-w-0 items-center gap-2.5 rounded-md",
          !compact && editing && "h-9",
          compact && "py-0.5",
          invalid && "ring-1 ring-destructive/70 px-1.5",
        )}
      >
        <Checkbox
          checked={checked}
          disabled={!editing}
          aria-invalid={invalid || undefined}
          aria-required={showRequired || undefined}
          className={cn(!editing && "disabled:cursor-default disabled:opacity-100")}
          onCheckedChange={(next) => {
            if (!editing) return;
            onChange?.(next === true);
          }}
        />
        <span className="text-[13px] font-medium leading-snug text-foreground/90">
          {label}
          {requiredMark}
          {info ? <FormFieldHint description={info} /> : null}
        </span>
      </label>
    );

    // Match text-field label + gap so the checkbox lines up with the input control.
    if (!compact) {
      return (
        <div
          data-field={fieldKey}
          className={cn("min-w-0 space-y-1", wide && "col-span-full", className)}
        >
          <div
            className="flex items-center gap-1.5 text-[13px] font-bold tracking-[0.02em] invisible select-none"
            aria-hidden
          >
            <span>&nbsp;</span>
          </div>
          {control}
        </div>
      );
    }

    return (
      <div
        data-field={fieldKey}
        className={cn("min-w-0", wide && "col-span-full", className)}
      >
        {control}
      </div>
    );
  }

  const inputClass = cn(
    mono && "font-mono text-xs",
    invalid && "border-destructive focus-visible:ring-destructive",
  );

  return (
    <div
      className={cn("min-w-0 space-y-1", wide && "col-span-full", className)}
      data-field={fieldKey}
    >
      <div className="flex items-center gap-1.5 text-[13px] font-bold tracking-[0.02em] text-foreground/90">
        <span>
          {label}
          {requiredMark}
        </span>
        {info ? <FormFieldHint description={info} /> : null}
      </div>
      {editing ? (
        kind === "date" ? (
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
          {kind === "date" ? formatDateDisplay(typeof value === "string" ? value : null) : dash(value)}
        </div>
      )}
    </div>
  );
}

export function ScanDossierSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-border/70 bg-card/90 shadow-[0_12px_40px_-28px_rgba(0,0,0,0.45)]">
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

/** @deprecated Prefer ScanDossierSection */
const DossierSection = ScanDossierSection;
/** @deprecated Prefer ScanField */
const Field = ScanField;

function sectionGridClass(section: { layout?: "grid" | "checks"; checksColumns?: 1 | 2 | 4 }) {
  if (section.layout !== "checks") {
    return "grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5";
  }
  if (section.checksColumns === 1) return "grid grid-cols-1 gap-2.5";
  if (section.checksColumns === 4) {
    return "grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4";
  }
  return "grid grid-cols-1 gap-2.5 sm:grid-cols-2";
}

export type ScanFieldDef<K extends string> = {
  key: K;
  label: string;
  kind?: ScanFieldKind;
  numberMode?: "int" | "decimal";
  mono?: boolean;
  info?: string;
  wide?: boolean;
  /** When primary key is empty, show this key's value (e.g. VIN / Hull ID). */
  fallbackKey?: K;
};

export type ScanSectionDef<K extends string> = {
  title: string;
  icon: "car" | "user" | "file" | "calendar" | "gauge" | "pen";
  layout?: "grid" | "checks";
  checksColumns?: 1 | 2 | 4;
  fields: ScanFieldDef<K>[];
};

const ICONS = {
  car: <Car className="h-3.5 w-3.5" />,
  user: <UserRound className="h-3.5 w-3.5" />,
  file: <FileText className="h-3.5 w-3.5" />,
  calendar: <CalendarDays className="h-3.5 w-3.5" />,
  gauge: <Gauge className="h-3.5 w-3.5" />,
  pen: <PenLine className="h-3.5 w-3.5" />,
} as const;

export function TypedScanFieldsView<K extends string>({
  fields,
  editing,
  onChange,
  sections,
  evidence,
  invalidFields,
  requiredFields,
  afterSections,
}: {
  fields: Record<string, string | boolean | null | undefined> | null | undefined;
  editing: boolean;
  onChange: (key: K, value: string | boolean | null) => void;
  sections: ScanSectionDef<K>[];
  evidence?: ApiDocumentEvidence[] | null;
  invalidFields?: ReadonlySet<string> | Record<string, string>;
  requiredFields?: ReadonlySet<string>;
  afterSections?: ReactNode;
}) {
  const f = fields ?? {};
  const isInvalid = (key: string) => {
    if (!invalidFields) return false;
    if (invalidFields instanceof Set) return invalidFields.has(key);
    return Boolean((invalidFields as Record<string, string>)[key]);
  };
  const isRequired = (key: string) => requiredFields?.has(key) ?? false;

  return (
    <div className="space-y-4">
      {sections.map((section) => {
        const boolOnly =
          section.layout === "checks" ||
          section.fields.every((field) => (field.kind ?? "text") === "bool");
        return (
          <DossierSection key={section.title} title={section.title} icon={ICONS[section.icon]}>
            <div className={sectionGridClass(section)}>
              {section.fields.map((field) => {
                const kind = field.kind ?? "text";
                if (kind === "bool") {
                  return (
                    <Field
                      key={field.key}
                      fieldKey={field.key}
                      label={field.label}
                      value={(f[field.key] as boolean | null | undefined) ?? false}
                      editing={editing}
                      kind="bool"
                      compact={boolOnly}
                      info={field.info}
                      wide={field.wide}
                      invalid={isInvalid(field.key)}
                      required={isRequired(field.key)}
                      onChange={(v) => onChange(field.key, v)}
                    />
                  );
                }
                return (
                  <Field
                    key={field.key}
                    fieldKey={field.key}
                    label={field.label}
                    value={coalesceText(f[field.key], field.fallbackKey ? f[field.fallbackKey] : null)}
                    mono={field.mono}
                    editing={editing}
                    kind={kind}
                    numberMode={field.numberMode}
                    info={field.info}
                    wide={field.wide}
                    invalid={isInvalid(field.key)}
                    required={isRequired(field.key)}
                    onChange={(v) =>
                      onChange(field.key, typeof v === "string" ? v : v == null ? null : String(v))
                    }
                  />
                );
              })}
            </div>
          </DossierSection>
        );
      })}

      {afterSections}

      <ScanEvidenceSection evidence={evidence} />
    </div>
  );
}

export function ScanEvidenceSection({
  evidence,
}: {
  evidence: ApiDocumentEvidence[] | null | undefined;
}) {
  const items = evidence ?? [];
  if (items.length === 0) return null;

  return (
    <DossierSection title="Signatures & evidence" icon={ICONS.pen}>
      <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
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
            </div>
          );
        })}
      </div>
    </DossierSection>
  );
}
