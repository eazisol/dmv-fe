import { z } from "zod";
import type {
  ApiShortcut,
  CreateShortcutPayload,
  UpdateShortcutPayload,
} from "@/lib/api/services/shortcuts";

const optionalString = z.string().trim();

export type ShortcutFormValues = {
  code: string;
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  type: string;
  isFavorite: boolean;
  isActive: boolean;
};

export const emptyShortcutFormValues: ShortcutFormValues = {
  code: "",
  name: "",
  street: "",
  city: "",
  state: "",
  zip: "",
  type: "",
  isFavorite: false,
  isActive: true,
};

export const shortcutFormSchema = z.object({
  code: z.string().trim().min(1, "Code is required").max(30),
  name: z.string().trim().min(1, "Name is required").max(200),
  street: optionalString.max(200),
  city: optionalString.max(100),
  state: optionalString.max(50),
  zip: optionalString.max(20),
  type: optionalString.max(80),
  isFavorite: z.boolean(),
  isActive: z.boolean(),
});

function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

export function toCreateShortcutPayload(
  values: ShortcutFormValues,
): CreateShortcutPayload {
  return {
    code: values.code.trim().toUpperCase(),
    name: values.name.trim(),
    street: emptyToNull(values.street),
    city: emptyToNull(values.city),
    state: emptyToNull(values.state),
    zip: emptyToNull(values.zip),
    type: emptyToNull(values.type),
    isFavorite: values.isFavorite,
    isActive: values.isActive,
  };
}

export function toUpdateShortcutPayload(
  values: ShortcutFormValues,
): UpdateShortcutPayload {
  return toCreateShortcutPayload(values);
}

export function shortcutToFormValues(shortcut: ApiShortcut): ShortcutFormValues {
  return {
    code: shortcut.code ?? "",
    name: shortcut.name ?? "",
    street: shortcut.street ?? "",
    city: shortcut.city ?? "",
    state: shortcut.state ?? "",
    zip: shortcut.zip ?? "",
    type: shortcut.type ?? "",
    isFavorite: shortcut.isFavorite,
    isActive: shortcut.isActive,
  };
}
