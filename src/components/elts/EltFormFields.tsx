import { TextField, SwitchField } from "@/components/form";
import type { EltFormValues } from "@/lib/elt-form";
import { cn } from "@/lib/utils";

const compactInputClassName = "h-8";

function Section({
  title,
  embedded,
  children,
}: {
  title: string;
  embedded?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("space-y-2", !embedded && "rounded-lg border p-3")}>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      {children}
    </section>
  );
}

export function EltFormFields({
  disabled = false,
  embedded = false,
  autoFocusCode = false,
}: {
  disabled?: boolean;
  embedded?: boolean;
  autoFocusCode?: boolean;
}) {
  return (
    <div className="space-y-2.5">
      <Section title="ELT" embedded={embedded}>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <TextField<EltFormValues>
            name="name"
            label="Lienholder Name"
            required
            maxLength={200}
            disabled={disabled}
            inputClassName={compactInputClassName}
          />
          <TextField<EltFormValues>
            name="code"
            label="ELT ID"
            required
            autoFocus={autoFocusCode}
            maxLength={30}
            disabled={disabled}
            inputClassName={compactInputClassName}
          />
        </div>
        <div className="flex flex-wrap gap-4 pt-0.5">
          <SwitchField<EltFormValues>
            name="isFavorite"
            label="Favorite (use regularly)"
            disabled={disabled}
          />
        </div>
      </Section>

      <Section title="Address" embedded={embedded}>
        <TextField<EltFormValues>
          name="street"
          label="Lienholder Address"
          maxLength={200}
          disabled={disabled}
          inputClassName={compactInputClassName}
        />
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <TextField<EltFormValues>
            name="city"
            label="City"
            maxLength={100}
            disabled={disabled}
            inputClassName={compactInputClassName}
          />
          <TextField<EltFormValues>
            name="state"
            label="State"
            maxLength={50}
            disabled={disabled}
            inputClassName={compactInputClassName}
          />
          <TextField<EltFormValues>
            name="zip"
            label="Zip"
            maxLength={20}
            disabled={disabled}
            inputClassName={compactInputClassName}
          />
        </div>
      </Section>
    </div>
  );
}
