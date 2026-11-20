import { http } from "@/lib/api/axios";
import type { ApiEnvelope } from "./auth";
import type { PagedResult } from "./users";

export interface ApiShortcutListItem {
  id: string;
  code: string;
  name: string;
  street: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  type: string | null;
  isFavorite: boolean;
  isActive: boolean;
  createdDate: string;
}

export interface ApiShortcut {
  id: string;
  code: string;
  name: string;
  street: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  type: string | null;
  isFavorite: boolean;
  isActive: boolean;
  createdBy: number | null;
  createdDate: string;
  editBy: number | null;
  editDate: string | null;
}

export interface CreateShortcutPayload {
  code: string;
  name: string;
  street?: string | null;
  city?: string | null;
  state?: string | null;
  zip?: string | null;
  type?: string | null;
  isFavorite: boolean;
  isActive: boolean;
}

export type UpdateShortcutPayload = CreateShortcutPayload;

export interface ApiShortcutImportResult {
  created: number;
  updated: number;
  skipped: number;
  totalParsed: number;
  errors: string[];
}

export const shortcutsService = {
  list: (params: {
    page: number;
    pageSize: number;
    search?: string;
    isActive?: boolean;
    isFavorite?: boolean;
  }) =>
    http.get<ApiEnvelope<PagedResult<ApiShortcutListItem>>>("Shortcuts", {
      params: {
        Page: params.page,
        PageSize: params.pageSize,
        Search: params.search ?? "",
        ...(params.isActive === undefined ? {} : { IsActive: params.isActive }),
        ...(params.isFavorite === undefined
          ? {}
          : { IsFavorite: params.isFavorite }),
      },
    }),

  getById: (id: string) =>
    http.get<ApiEnvelope<ApiShortcut>>(`Shortcuts/${id}`),

  create: (payload: CreateShortcutPayload) =>
    http.post<ApiEnvelope<ApiShortcut>>("Shortcuts", payload),

  update: (id: string, payload: UpdateShortcutPayload) =>
    http.put<ApiEnvelope<ApiShortcut>>(`Shortcuts/${id}`, payload),

  remove: (id: string) => http.delete<ApiEnvelope<null>>(`Shortcuts/${id}`),

  importPdf: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return http.post<ApiEnvelope<ApiShortcutImportResult>>(
      "Shortcuts/import",
      form,
      { timeout: 600_000 },
    );
  },
};

export function shortcutDisplayName(
  shortcut: Pick<ApiShortcutListItem, "code" | "name"> | null | undefined,
): string {
  if (!shortcut) return "—";
  const name = shortcut.name?.trim();
  const code = shortcut.code?.trim();
  if (name && code) return `${code} — ${name}`;
  return name || code || "—";
}
