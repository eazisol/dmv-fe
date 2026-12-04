import {
  PhoneNumberField,
  TextareaField,
  TextField,
} from "@/components/form";
import type { CustomerFormValues } from "@/lib/customer-form";

export function CustomerFormFields({
  disabled = false,
  autoFocusFirstName = false,
}: {
  disabled?: boolean;
  /** Kept for call-site compatibility; sections no longer wrap fields. */
  embedded?: boolean;
  autoFocusFirstName?: boolean;
}) {
  return (
    <div className="space-y-3">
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

      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        <TextField<CustomerFormValues>
          name="dealerNumber"
          label="Dealer number"
          placeholder="Optional"
          maxLength={40}
          disabled={disabled}
        />
      </div>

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

      <div className="space-y-2">
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-4">
          <div className="md:col-span-2">
            <TextField<CustomerFormValues>
              name="streetLine1"
              label="Address"
              maxLength={200}
              disabled={disabled}
            />
          </div>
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
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-4">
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
      </div>

      <TextareaField<CustomerFormValues>
        name="notes"
        label="Notes"
        rows={2}
        maxLength={2000}
        disabled={disabled}
      />
    </div>
  );
}
