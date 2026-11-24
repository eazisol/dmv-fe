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

function FieldGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
      {children}
    </div>
  );
}

export type ScanFieldKind = "text" | "bool";

export type ScanFieldDef<K extends string> = {
  key: K;
  label: string;
  kind?: ScanFieldKind;
  mono?: boolean;
  info?: string;
};

export type ScanSectionDef<K extends string> = {
  title: string;
  icon: "car" | "user" | "file" | "calendar" | "gauge" | "pen";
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
}: {
  fields: Record<string, string | boolean | null | undefined> | null | undefined;
  editing: boolean;
  onChange: (key: K, value: string | boolean | null) => void;
  sections: ScanSectionDef<K>[];
  evidence?: ApiDocumentEvidence[] | null;
}) {
  const f = fields ?? {};

  return (
    <div className="space-y-4">
      {sections.map((section) => (
        <DossierSection key={section.title} title={section.title} icon={ICONS[section.icon]}>
          <FieldGrid>
            {section.fields.map((field) =>
              field.kind === "bool" ? (
                <Field
                  key={field.key}
                  label={field.label}
                  value={(f[field.key] as boolean | null | undefined) ?? false}
                  editing={editing}
                  kind="bool"
                  info={field.info}
                  onChange={(v) => onChange(field.key, v)}
                />
              ) : (
                <Field
                  key={field.key}
                  label={field.label}
                  value={f[field.key] as string | null | undefined}
                  mono={field.mono}
                  editing={editing}
                  info={field.info}
                  onChange={(v) =>
                    onChange(field.key, typeof v === "string" ? v : v == null ? null : String(v))
                  }
                />
              ),
            )}
          </FieldGrid>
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
            </div>
          );
        })}
      </FieldGrid>
    </DossierSection>
  );
}
