import { z } from "zod";
import type {
  ApiElt,
  CreateEltPayload,
  UpdateEltPayload,
} from "@/lib/api/services/elts";

const optionalString = z.string().trim();

export type EltFormValues = {
  code: string;
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  isFavorite: boolean;
  isActive: boolean;
};

export const emptyEltFormValues: EltFormValues = {
  code: "",
  name: "",
  street: "",
  city: "",
  state: "",
  zip: "",
  isFavorite: false,
  isActive: true,
};

export const eltFormSchema = z.object({
  code: z.string().trim().min(1, "Code is required").max(30),
  name: z.string().trim().min(1, "Lienholder name is required").max(200),
  street: optionalString.max(200),
  city: optionalString.max(100),
  state: optionalString.max(50),
  zip: optionalString.max(20),
  isFavorite: z.boolean(),
  isActive: z.boolean(),
});

function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

export function toCreateEltPayload(values: EltFormValues): CreateEltPayload {
  return {
    code: values.code.trim().toUpperCase(),
    name: values.name.trim(),
    street: emptyToNull(values.street),
    city: emptyToNull(values.city),
    state: emptyToNull(values.state),
    zip: emptyToNull(values.zip),
    isFavorite: values.isFavorite,
    isActive: values.isActive,
  };
}

export function toUpdateEltPayload(values: EltFormValues): UpdateEltPayload {
  return toCreateEltPayload(values);
}

export function eltToFormValues(item: ApiElt): EltFormValues {
  return {
    code: item.code ?? "",
    name: item.name ?? "",
    street: item.street ?? "",
    city: item.city ?? "",
    state: item.state ?? "",
    zip: item.zip ?? "",
    isFavorite: item.isFavorite,
    isActive: item.isActive,
  };
}
