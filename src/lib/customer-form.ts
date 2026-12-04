import { z } from "zod";
import { getPhoneLengthError } from "@/components/form/PhoneNumberField";
import type {
  ApiCustomer,
  CreateCustomerPayload,
  UpdateCustomerPayload,
} from "@/lib/api/services/customers";

const optionalString = z.string().trim();

function maxLen(label: string, max: number) {
  return optionalString.max(max, `${label} must be at most ${max} characters`);
}

const phoneField = z
  .string()
  .trim()
  .max(20, "Phone must be at most 20 characters")
  .superRefine((v, ctx) => {
    if (!v) return;
    if (getPhoneLengthError(v, undefined, { requireMin: true })) {
      ctx.addIssue({
        code: "custom",
        message: "Enter a valid phone number for the selected country.",
      });
    }
  });

const emailField = z
  .string()
  .trim()
  .max(120, "Email must be at most 120 characters")
  .superRefine((v, ctx) => {
    if (!v) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      ctx.addIssue({ code: "custom", message: "Enter a valid email address." });
    }
  });

export type CustomerFormValues = {
  firstName: string;
  lastName: string;
  customerNumber: string;
  dealerNumber: string;
  phone: string;
  email: string;
  streetLine1: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  isActive: boolean;
  notes: string;
};

export const emptyCustomerFormValues: CustomerFormValues = {
  firstName: "",
  lastName: "",
  customerNumber: "",
  dealerNumber: "",
  phone: "",
  email: "",
  streetLine1: "",
  city: "",
  state: "",
  zip: "",
  country: "",
  isActive: true,
  notes: "",
};

export const customerFormSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, "First name is required")
    .max(60, "First name must be at most 60 characters"),
  lastName: z
    .string()
    .trim()
    .min(1, "Last name is required")
    .max(60, "Last name must be at most 60 characters"),
  customerNumber: z
    .string()
    .trim()
    .max(80, "Customer number must be at most 80 characters"),
  dealerNumber: maxLen("Dealer number", 40),
  phone: phoneField,
  email: emailField,
  streetLine1: maxLen("Address", 200),
  city: maxLen("City", 100),
  state: maxLen("State", 50),
  zip: maxLen("ZIP", 20),
  country: maxLen("Country", 80),
  isActive: z.boolean(),
  notes: maxLen("Notes", 2000),
});

function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function resolveCustomerNumber(value: string): string {
  const trimmed = value.trim();
  if (trimmed) return trimmed;
  return `C-${Date.now()}`;
}

export function toCreateCustomerPayload(values: CustomerFormValues): CreateCustomerPayload {
  return {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    customerNumber: resolveCustomerNumber(values.customerNumber),
    dealerNumber: emptyToNull(values.dealerNumber),
    phone: emptyToNull(values.phone),
    email: emptyToNull(values.email),
    streetLine1: emptyToNull(values.streetLine1),
    city: emptyToNull(values.city),
    state: emptyToNull(values.state),
    zip: emptyToNull(values.zip),
    country: emptyToNull(values.country),
    isActive: values.isActive,
    notes: emptyToNull(values.notes),
  };
}

export function toUpdateCustomerPayload(values: CustomerFormValues): UpdateCustomerPayload {
  return toCreateCustomerPayload(values);
}

export function customerToFormValues(customer: ApiCustomer): CustomerFormValues {
  return {
    firstName: customer.firstName ?? "",
    lastName: customer.lastName ?? "",
    customerNumber: customer.customerNumber ?? "",
    dealerNumber: customer.dealerNumber ?? "",
    phone: customer.phone ?? "",
    email: customer.email ?? "",
    streetLine1: customer.streetLine1 ?? "",
    city: customer.city ?? "",
    state: customer.state ?? "",
    zip: customer.zip ?? "",
    country: customer.country ?? "",
    isActive: customer.isActive,
    notes: customer.notes ?? "",
  };
}
