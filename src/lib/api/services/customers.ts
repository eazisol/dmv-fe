import { http } from "@/lib/api/axios";
import type { ApiEnvelope } from "./auth";
import type { PagedResult } from "./users";

export interface ApiCustomerListItem {
  id: string;
  firstName: string;
  lastName: string;
  customerNumber: string;
  dealerNumber?: string | null;
  phone: string | null;
  email: string | null;
  city: string | null;
  state: string | null;
  isActive: boolean;
  createdDate: string;
}

export interface ApiCustomer {
  id: string;
  firstName: string;
  lastName: string;
  customerNumber: string;
  dealerNumber?: string | null;
  phone: string | null;
  email: string | null;
  streetLine1: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  country: string | null;
  isActive: boolean;
  notes: string | null;
  createdBy: number | null;
  createdDate: string;
  editBy: number | null;
  editDate: string | null;
}

export interface CreateCustomerPayload {
  firstName: string;
  lastName: string;
  customerNumber: string;
  dealerNumber?: string | null;
  phone?: string | null;
  email?: string | null;
  streetLine1?: string | null;
  city?: string | null;
  state?: string | null;
  zip?: string | null;
  country?: string | null;
  isActive: boolean;
  notes?: string | null;
}

export type UpdateCustomerPayload = CreateCustomerPayload;

export const customersService = {
  list: (params: {
    page: number;
    pageSize: number;
    search?: string;
    isActive?: boolean;
  }) =>
    http.get<ApiEnvelope<PagedResult<ApiCustomerListItem>>>("Customers", {
      params: {
        Page: params.page,
        PageSize: params.pageSize,
        Search: params.search ?? "",
        ...(params.isActive === undefined ? {} : { IsActive: params.isActive }),
      },
    }),

  getById: (id: string) =>
    http.get<ApiEnvelope<ApiCustomer>>(`Customers/${id}`),

  create: (payload: CreateCustomerPayload) =>
    http.post<ApiEnvelope<ApiCustomer>>("Customers", payload),

  update: (id: string, payload: UpdateCustomerPayload) =>
    http.put<ApiEnvelope<ApiCustomer>>(`Customers/${id}`, payload),

  remove: (id: string) => http.delete<ApiEnvelope<null>>(`Customers/${id}`),
};

export function customerDisplayName(
  customer: Pick<ApiCustomerListItem, "firstName" | "lastName"> | null | undefined,
): string {
  if (!customer) return "—";
  return [customer.firstName, customer.lastName].filter(Boolean).join(" ").trim() || "—";
}
