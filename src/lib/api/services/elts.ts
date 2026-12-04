import { http } from "@/lib/api/axios";
import type { ApiEnvelope } from "./auth";
import type { PagedResult } from "./users";

export interface ApiEltListItem {
  id: string;
  code: string;
  name: string;
  street: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  isFavorite: boolean;
  isActive: boolean;
  createdDate: string;
}

export interface ApiElt {
  id: string;
  code: string;
  name: string;
  street: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  isFavorite: boolean;
  isActive: boolean;
  createdBy: number | null;
  createdDate: string;
  editBy: number | null;
  editDate: string | null;
}

export interface CreateEltPayload {
  code: string;
  name: string;
  street?: string | null;
  city?: string | null;
  state?: string | null;
  zip?: string | null;
  isFavorite: boolean;
  isActive: boolean;
}

export type UpdateEltPayload = CreateEltPayload;

export interface ApiEltImportResult {
  created: number;
  updated: number;
  skipped: number;
  totalParsed: number;
  errors: string[];
}

export const eltsService = {
  list: (params: {
    page: number;
    pageSize: number;
    search?: string;
    isActive?: boolean;
    isFavorite?: boolean;
  }) =>
    http.get<ApiEnvelope<PagedResult<ApiEltListItem>>>("EltNumbers", {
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
    http.get<ApiEnvelope<ApiElt>>(`EltNumbers/${id}`),

  create: (payload: CreateEltPayload) =>
    http.post<ApiEnvelope<ApiElt>>("EltNumbers", payload),

  update: (id: string, payload: UpdateEltPayload) =>
    http.put<ApiEnvelope<ApiElt>>(`EltNumbers/${id}`, payload),

  remove: (id: string) => http.delete<ApiEnvelope<null>>(`EltNumbers/${id}`),

  importPdf: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return http.post<ApiEnvelope<ApiEltImportResult>>(
      "EltNumbers/import",
      form,
      { timeout: 600_000 },
    );
  },

  importCsv: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return http.post<ApiEnvelope<ApiEltImportResult>>(
      "EltNumbers/import-csv",
      form,
      { timeout: 120_000 },
    );
  },
};

export function eltDisplayName(
  item: Pick<ApiEltListItem, "code" | "name"> | null | undefined,
): string {
  if (!item) return "—";
  const name = item.name?.trim();
  const code = item.code?.trim();
  if (code && name) return `${code} — ${name}`;
  return name || code || "—";
}
