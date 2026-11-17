import {
  PhoneNumberField,
  TextareaField,
  TextField,
} from "@/components/form";
import type { CustomerFormValues } from "@/lib/customer-form";
import { cn } from "@/lib/utils";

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
    <section className={cn("space-y-3", !embedded && "rounded-lg border p-4")}>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      {children}
    </section>
  );
}

export function CustomerFormFields({
  disabled = false,
  embedded = false,
  autoFocusFirstName = false,
}: {
  disabled?: boolean;
  embedded?: boolean;
  autoFocusFirstName?: boolean;
}) {
  return (
    <div className="space-y-4">
      <Section title="Customer" embedded={embedded}>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          <TextField<CustomerFormValues>
            name="firstName"
            label="First name"
            required
            autoFocus={autoFocusFirstName}
            maxLength={60}
            disabled={disabled}
          />
          <TextField<CustomerFormValues>
            name="lastName"
            label="Last name"
            required
            maxLength={60}
            disabled={disabled}
          />
        </div>
        <TextField<CustomerFormValues>
          name="customerNumber"
          label="Customer #"
          required
          maxLength={80}
          disabled={disabled}
        />
      </Section>

      <Section title="Contact" embedded={embedded}>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          <PhoneNumberField<CustomerFormValues>
            name="phone"
            label="Phone"
            placeholder="Phone number"
            disabled={disabled}
          />
          <TextField<CustomerFormValues>
            name="email"
            label="Email"
            type="email"
            placeholder="name@example.com"
            maxLength={120}
            disabled={disabled}
          />
        </div>
      </Section>

      <Section title="Address" embedded={embedded}>
        <TextField<CustomerFormValues>
          name="streetLine1"
          label="Street"
          maxLength={200}
          disabled={disabled}
        />
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          <TextField<CustomerFormValues>
            name="city"
            label="City"
            maxLength={100}
            disabled={disabled}
          />
          <TextField<CustomerFormValues>
            name="state"
            label="State"
            maxLength={50}
            disabled={disabled}
          />
        </div>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          <TextField<CustomerFormValues>
            name="zip"
            label="ZIP"
            maxLength={20}
            disabled={disabled}
          />
          <TextField<CustomerFormValues>
            name="country"
            label="Country"
            maxLength={80}
            disabled={disabled}
          />
        </div>
      </Section>

      <Section title="Notes" embedded={embedded}>
        <TextareaField<CustomerFormValues>
          name="notes"
          label="Notes"
          rows={3}
          maxLength={2000}
          disabled={disabled}
        />
      </Section>
    </div>
  );
}
