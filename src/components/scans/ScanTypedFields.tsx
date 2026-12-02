import type { ReactNode } from "react";
import {
  CalendarDays,
  Car,
  FileText,
  Gauge,
  PenLine,
  UserRound,
} from "lucide-react";
import { FormFieldHint } from "@/components/form/FormFieldLabel";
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

function Field({
  label,
  value,
  mono = false,
  editing = false,
  kind = "text",
  info,
  wide = false,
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
  wide?: boolean;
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

  if (kind === "bool") {
    const checked = value === true;
    return (
      <label
        data-field={fieldKey}
        className={cn(
          "flex min-w-0 items-start gap-2.5 rounded-md py-0.5",
          wide && "col-span-full",
          invalid && "ring-1 ring-destructive/70 px-1.5",
          className,
        )}
      >
        <Checkbox
          checked={checked}
          disabled={!editing}
          aria-invalid={invalid || undefined}
          aria-required={showRequired || undefined}
          className={cn("mt-0.5", !editing && "disabled:cursor-default disabled:opacity-100")}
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
  }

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

export type ScanFieldKind = "text" | "bool";

export type ScanFieldDef<K extends string> = {
  key: K;
  label: string;
  kind?: ScanFieldKind;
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
}: {
  fields: Record<string, string | boolean | null | undefined> | null | undefined;
  editing: boolean;
  onChange: (key: K, value: string | boolean | null) => void;
  sections: ScanSectionDef<K>[];
  evidence?: ApiDocumentEvidence[] | null;
  invalidFields?: ReadonlySet<string> | Record<string, string>;
  requiredFields?: ReadonlySet<string>;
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
      {sections.map((section) => (
        <DossierSection key={section.title} title={section.title} icon={ICONS[section.icon]}>
          <div className={sectionGridClass(section)}>
            {section.fields.map((field) =>
              field.kind === "bool" ? (
                <Field
                  key={field.key}
                  fieldKey={field.key}
                  label={field.label}
                  value={(f[field.key] as boolean | null | undefined) ?? false}
                  editing={editing}
                  kind="bool"
                  info={field.info}
                  wide={field.wide}
                  invalid={isInvalid(field.key)}
                  required={isRequired(field.key)}
                  onChange={(v) => onChange(field.key, v)}
                />
              ) : (
                <Field
                  key={field.key}
                  fieldKey={field.key}
                  label={field.label}
                  value={coalesceText(f[field.key], field.fallbackKey ? f[field.fallbackKey] : null)}
                  mono={field.mono}
                  editing={editing}
                  info={field.info}
                  wide={field.wide}
                  invalid={isInvalid(field.key)}
                  required={isRequired(field.key)}
                  onChange={(v) =>
                    onChange(field.key, typeof v === "string" ? v : v == null ? null : String(v))
                  }
                />
              ),
            )}
          </div>
        </DossierSection>
      ))}

      <EvidenceSection evidence={evidence} />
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
