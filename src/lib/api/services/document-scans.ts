import { http } from "@/lib/api/axios";
import { appConfig } from "@/lib/app-config";
import type { ApiEnvelope } from "./auth";
import type { PagedResult } from "./users";

export interface ApiReg397Fields {
  dateFirstSoldAsNew: string | null;
  dateFirstOperated: string | null;
  temporaryLicensePlate: string | null;
  nrmInd: boolean | null;
  make: string | null;
  yearModel: string | null;
  model: string | null;
  bodyType: string | null;
  motivePower: string | null;
  numberOfAxles: string | null;
  unladenWeight: string | null;
  vin: string | null;
  motorcycleEngineNumber: string | null;
  ohvMcDealersOnly: string | null;
  lengthInches: string | null;
  widthInches: string | null;
  gvwr: string | null;
  countyOfResidence: string | null;
  buyerFullName: string | null;
  coOwnerAndOr: string | null;
  equipmentNumber: string | null;
  driverLicenseOrId: string | null;
  driverLicenseState: string | null;
  purchaserPhysicalAddress: string | null;
  purchaserAptSteNo: string | null;
  purchaserCity: string | null;
  purchaserState: string | null;
  purchaserZip: string | null;
  purchaserMailingAddress: string | null;
  purchaserMailingAptSteNo: string | null;
  purchaserMailingCity: string | null;
  purchaserMailingState: string | null;
  purchaserMailingZip: string | null;
  lesseeAddress: string | null;
  lesseeAptSteNo: string | null;
  lesseeCity: string | null;
  lesseeState: string | null;
  lesseeZip: string | null;
  passengerVehicleForHire: boolean | null;
  lienholderOrLegalOwner: string | null;
  lienholderAddress: string | null;
  electronicLienholderId: string | null;
  soldToDate: string | null;
  buyerSignaturePresent: boolean | null;
  costLine: string | null;
  costLineAOption: string | null;
  costCompleteVehicleSelected: boolean | null;
  costChassisOnlySelected: boolean | null;
  costCabAndChassisSelected: boolean | null;
  costLineBSelected: boolean | null;
  costLineBDescription: string | null;
  datePurchasedAcquired: string | null;
  costAmount: string | null;
  odometerReading: string | null;
  odometerNotActualMileage: boolean | null;
  odometerExceedsMechanicalLimits: boolean | null;
  dealerNumber: string | null;
  sellerPermitNumber: string | null;
  odometerDate: string | null;
  buyerPrintedName: string | null;
  buyerAddress: string | null;
  buyerOdometerSignaturePresent: boolean | null;
  sellerPrintedName: string | null;
  sellerAddress: string | null;
  sellerOdometerSignaturePresent: boolean | null;
  ohvOnHighwaySelected: boolean | null;
  ohvOffHighwaySelected: boolean | null;
  evidence: ApiDocumentEvidence[] | null;
}

export interface ApiDocumentEvidence {
  key: string;
  title: string;
  role: string;
  kind: string;
  imagePath: string;
}

export interface ApiDocumentScanListItem {
  id: string;
  documentType: string;
  documentTypeLabel: string;
  status: string;
  originalFileName: string;
  vin: string | null;
  buyerName: string | null;
  make: string | null;
  modelYear: string | null;
  customerId: string | null;
  customerName: string | null;
  customerNumber: string | null;
  sourcePageStart: number;
  sourcePageEnd: number;
  createdDate: string;
}

export interface ApiDocumentScan {
  id: string;
  documentType: string;
  documentTypeLabel: string;
  status: string;
  originalFileName: string;
  filePath: string;
  previewImagePath: string | null;
  sourcePageStart: number;
  sourcePageEnd: number;
  sourcePageCount: number;
  vin: string | null;
  buyerName: string | null;
  make: string | null;
  modelYear: string | null;
  customerId: string | null;
  customerName: string | null;
  customerNumber: string | null;
  extractionNotes: string | null;
  rawOcrText: string | null;
  fields: ApiReg397Fields;
  createdDate: string;
  editDate: string | null;
}

export function resolveUploadUrl(path: string | null | undefined): string {
  if (!path?.trim()) return "";
  const trimmed = path.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  const base = appConfig.apiBaseUrl.replace(/\/api\/?$/, "");
  return `${base}${trimmed.startsWith("/") ? trimmed : `/${trimmed}`}`;
}

export const documentScansService = {
  list: (params: {
    page: number;
    pageSize: number;
    search?: string;
    status?: string;
    customerId?: string;
  }) =>
    http.get<ApiEnvelope<PagedResult<ApiDocumentScanListItem>>>("DocumentScans", {
      params: {
        Page: params.page,
        PageSize: params.pageSize,
        Search: params.search ?? "",
        ...(params.status ? { Status: params.status } : {}),
        ...(params.customerId ? { customerId: params.customerId } : {}),
      },
    }),

  getById: (id: string) =>
    http.get<ApiEnvelope<ApiDocumentScan>>(`DocumentScans/${id}`),

  scan: (file: File, customerId?: string) => {
    const form = new FormData();
    form.append("file", file);
    if (customerId) form.append("customerId", customerId);
    return http.post<ApiEnvelope<ApiDocumentScan>>("DocumentScans/scan", form, {
      timeout: 120_000,
    });
  },

  rescan: (id: string) =>
    http.post<ApiEnvelope<ApiDocumentScan>>(`DocumentScans/${id}/rescan`, undefined, {
      timeout: 120_000,
    }),

  updateFields: (id: string, fields: ApiReg397Fields) =>
    http.put<ApiEnvelope<ApiDocumentScan>>(`DocumentScans/${id}/fields`, fields),

  remove: (id: string) => http.delete<ApiEnvelope<null>>(`DocumentScans/${id}`),
};
