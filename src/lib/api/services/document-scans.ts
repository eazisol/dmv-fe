import { http } from "@/lib/api/axios";
import { appConfig } from "@/lib/app-config";
import type { ApiEnvelope } from "./auth";
import type { PagedResult } from "./users";

export const DOCUMENT_SCAN_TYPES = {
  REG_397: "REG_397",
  REG_51: "REG_51",
  REG_227: "REG_227",
  REG_262: "REG_262",
  REG_156: "REG_156",
  REG_343: "REG_343",
} as const;

export const DOCUMENT_SCAN_TYPE_OPTIONS = [
  { value: DOCUMENT_SCAN_TYPES.REG_397, label: "REG 397 — New Vehicle Registration" },
  { value: DOCUMENT_SCAN_TYPES.REG_51, label: "REG 51 — Report of Sale (Used)" },
  { value: DOCUMENT_SCAN_TYPES.REG_227, label: "REG 227 — Replacement / Transfer of Title" },
  { value: DOCUMENT_SCAN_TYPES.REG_262, label: "REG 262 — Transfer & Reassignment" },
  { value: DOCUMENT_SCAN_TYPES.REG_156, label: "REG 156 — Replacement Plates / Stickers" },
  { value: DOCUMENT_SCAN_TYPES.REG_343, label: "REG 343 — Title or Registration" },
] as const;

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

export interface ApiReg51Fields {
  dealNumber: string | null;
  stockNumber: string | null;
  custNumber: string | null;
  dmvFees: string | null;
  reportNumber: string | null;
  officeNumber: string | null;
  dateSold: string | null;
  dateOperated: string | null;
  cost: string | null;
  nrmInd: boolean | null;
  temporaryLicensePlate: string | null;
  make: string | null;
  yearModel: string | null;
  model: string | null;
  bodyType: string | null;
  motivePower: string | null;
  numberOfAxles: string | null;
  unladenWeight: string | null;
  vin: string | null;
  motorcycleEngineNumber: string | null;
  lastRegisteredInStateOf: string | null;
  yearRegistered: string | null;
  licensePlateNumber: string | null;
  gvwr: string | null;
  revivedJunkOrSalvageNumber: string | null;
  countyOfResidence: string | null;
  buyerFullName: string | null;
  driverLicenseOrId: string | null;
  coOwnerAndOr: string | null;
  coOwnerLastName: string | null;
  coOwnerFirstName: string | null;
  coOwnerMiddleName: string | null;
  coOwnerSuffix: string | null;
  coOwnerDriverLicenseOrId: string | null;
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
  dealerName: string | null;
  authorizedAgentName: string | null;
  dealerAddress: string | null;
  dealerCity: string | null;
  dealerState: string | null;
  dealerZip: string | null;
  dealerNumber: string | null;
  sellerPermitNumber: string | null;
  salespersonNumber: string | null;
  purchaserSignaturePresent: boolean | null;
  purchaserSignatureName: string | null;
  lienholder: string | null;
  evidence: ApiDocumentEvidence[] | null;
}

export interface ApiReg227Fields {
  replacementTitleSelected: boolean | null;
  transferWithReplacementSelected: boolean | null;
  licensePlateNumber: string | null;
  vin: string | null;
  yearMake: string | null;
  make: string | null;
  yearModel: string | null;
  buyerFullName: string | null;
  driverLicenseOrId: string | null;
  driverLicenseState: string | null;
  coOwnerName: string | null;
  coOwnerDriverLicenseOrId: string | null;
  coOwnerDriverLicenseState: string | null;
  purchaserPhysicalAddress: string | null;
  purchaserAptSteNo: string | null;
  purchaserCity: string | null;
  purchaserState: string | null;
  purchaserZip: string | null;
  countyOfResidence: string | null;
  purchaserMailingAddress: string | null;
  purchaserMailingAptSteNo: string | null;
  purchaserMailingCity: string | null;
  purchaserMailingState: string | null;
  purchaserMailingZip: string | null;
  legalOwnerName: string | null;
  legalOwnerAddress: string | null;
  titleLost: boolean | null;
  titleStolen: boolean | null;
  titleIllegibleMutilated: boolean | null;
  titleNotReceivedFromPriorOwner: boolean | null;
  titleNotReceivedFromDmv: boolean | null;
  section3PrintedName: string | null;
  section3Date: string | null;
  section3Phone: string | null;
  section3SignaturePresent: boolean | null;
  section4PrintedName: string | null;
  section4Date: string | null;
  section4Phone: string | null;
  section4SignaturePresent: boolean | null;
  evidence: ApiDocumentEvidence[] | null;
}

export interface ApiReg262Fields {
  vin: string | null;
  yearModel: string | null;
  make: string | null;
  licensePlateNumber: string | null;
  motorcycleEngineNumber: string | null;
  sellerName: string | null;
  buyerFullName: string | null;
  saleDate: string | null;
  sellingPrice: string | null;
  giftRelationship: string | null;
  giftValue: string | null;
  odometerReading: string | null;
  odometerNotActualMileage: boolean | null;
  odometerExceedsMechanicalLimits: boolean | null;
  odometerDiscrepancyExplain: string | null;
  buyer1PrintedName: string | null;
  buyer1DriverLicenseOrId: string | null;
  buyer1Date: string | null;
  buyer2PrintedName: string | null;
  buyer2DriverLicenseOrId: string | null;
  buyer2Date: string | null;
  buyerMailingAddress: string | null;
  buyerPhone: string | null;
  sellerPrintedName: string | null;
  sellerDriverLicenseOrDealerId: string | null;
  sellerDate: string | null;
  sellerMailingAddress: string | null;
  sellerPhone: string | null;
  powerOfAttorneyAppoint: string | null;
  powerOfAttorneyFor: string | null;
  evidence: ApiDocumentEvidence[] | null;
}

export interface ApiReg156Fields {
  licensePlateNumber: string | null;
  make: string | null;
  vin: string | null;
  yearModel: string | null;
  hullIdNumber: string | null;
  reproducedForm: string | null;
  disabledPersonPlacardNumber: string | null;
  birthDate: string | null;
  engineNumber: string | null;
  buyerFullName: string | null;
  driverLicenseOrId: string | null;
  coOwnerName: string | null;
  coOwnerDriverLicenseOrId: string | null;
  purchaserPhysicalAddress: string | null;
  purchaserAptSteNo: string | null;
  purchaserCity: string | null;
  purchaserState: string | null;
  purchaserZip: string | null;
  countyOfResidence: string | null;
  purchaserMailingAddress: string | null;
  purchaserMailingAptSteNo: string | null;
  purchaserMailingCity: string | null;
  purchaserMailingState: string | null;
  purchaserMailingZip: string | null;
  requestLicensePlates: boolean | null;
  requestRegistrationCard: boolean | null;
  requestYearSticker: boolean | null;
  requestMonthSticker: boolean | null;
  requestVesselYearSticker: boolean | null;
  requestDisabledPersonPlacard: boolean | null;
  requestPfrSticker: boolean | null;
  requestTrailerOrOhvIdCard: boolean | null;
  requestVesselCertificateOfNumber: boolean | null;
  requestVesselMusselFeeSticker: boolean | null;
  requestDisabledPersonIdCard: boolean | null;
  requestPnoCard: boolean | null;
  requestCvraWeightDecal: boolean | null;
  requestCvraYearSticker: boolean | null;
  itemLost: boolean | null;
  itemStolen: boolean | null;
  itemDestroyedMutilated: boolean | null;
  itemNotReceivedFromDmv: boolean | null;
  itemNotReceivedFromPriorOwner: boolean | null;
  itemSurrendered: boolean | null;
  platesSurrenderedCount: string | null;
  platesSurrenderedOne: boolean | null;
  platesSurrenderedTwo: boolean | null;
  specialPlatesRetained: boolean | null;
  requestingRegistrationCardCurrentAddress: boolean | null;
  perCvc4467: boolean | null;
  itemOtherExplain: string | null;
  oneLicensePlateMissing: boolean | null;
  twoOrSinglePlateMissing: boolean | null;
  certifierPrintedName: string | null;
  certifierTitle: string | null;
  certifierSignaturePresent: boolean | null;
  certifierDate: string | null;
  certifierPhone: string | null;
  certifierEmail: string | null;
  dmvDlIdOlNumber: string | null;
  dmvDlIdOlCa: boolean | null;
  dmvDlIdOlOutOfState: boolean | null;
  dmvPriorRdfNumber: string | null;
  dmvPriorRdfCa: boolean | null;
  dmvPriorRdfOutOfState: boolean | null;
  dmvPlatesSurrendered: string | null;
  dmvTechInitials: string | null;
  dmvOffice: string | null;
  dmvOfficeDate: string | null;
  dmvOfficeId: string | null;
  evidence: ApiDocumentEvidence[] | null;
}

export interface ApiReg343Fields {
  vin: string | null;
  make: string | null;
  yearModel: string | null;
  fuelType: string | null;
  licensePlateNumber: string | null;
  modelOrSeries: string | null;
  bodyType: string | null;
  motorcycleEngineNumber: string | null;
  vehicleType: string | null;
  forHire: boolean | null;
  heavyCommercial: boolean | null;
  numberOfAxles: string | null;
  unladenWeight: string | null;
  weightActualOrEstimated: string | null;
  buyerFullName: string | null;
  driverLicenseOrId: string | null;
  driverLicenseState: string | null;
  coOwnerName: string | null;
  coOwnerDriverLicenseOrId: string | null;
  coOwnerAndOr: string | null;
  purchaserPhysicalAddress: string | null;
  purchaserAptSteNo: string | null;
  purchaserCity: string | null;
  purchaserState: string | null;
  purchaserZip: string | null;
  countyOfResidence: string | null;
  equipmentNumber: string | null;
  purchaserMailingAddress: string | null;
  lesseeAddress: string | null;
  trailerCoachLocation: string | null;
  legalOwnerName: string | null;
  electronicLienholderId: string | null;
  legalOwnerAddress: string | null;
  legalOwnerCity: string | null;
  legalOwnerState: string | null;
  legalOwnerZip: string | null;
  odometerReading: string | null;
  odometerContext: string | null;
  odometerUnit: string | null;
  odometerActualMileage: boolean | null;
  odometerNotActualMileage: boolean | null;
  odometerExceedsMechanicalLimits: boolean | null;
  dateEnteredCalifornia: string | null;
  dateFirstOperatedCalifornia: string | null;
  dateBecameResident: string | null;
  datePurchasedAcquired: string | null;
  purchasedNewOrUsed: string | null;
  purchasedInsideOrOutsideCa: string | null;
  purchasePrice: string | null;
  purchasedFrom: string | null;
  giftValue: string | null;
  tradeValue: string | null;
  bodyModifications: boolean | null;
  revivedJunkOrSalvageCost: string | null;
  evidence: ApiDocumentEvidence[] | null;
}

export type ApiScanFields =
  | ApiReg397Fields
  | ApiReg51Fields
  | ApiReg227Fields
  | ApiReg262Fields
  | ApiReg156Fields
  | ApiReg343Fields;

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
  fields: ApiReg397Fields | null;
  reg51Fields: ApiReg51Fields | null;
  reg227Fields: ApiReg227Fields | null;
  reg262Fields: ApiReg262Fields | null;
  reg156Fields: ApiReg156Fields | null;
  reg343Fields: ApiReg343Fields | null;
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
    documentType?: string;
    customerId?: string;
  }) =>
    http.get<ApiEnvelope<PagedResult<ApiDocumentScanListItem>>>("DocumentScans", {
      params: {
        Page: params.page,
        PageSize: params.pageSize,
        Search: params.search ?? "",
        ...(params.status ? { Status: params.status } : {}),
        ...(params.documentType ? { DocumentType: params.documentType } : {}),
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

  createManual: (payload: { documentType: string; customerId?: string }) =>
    http.post<ApiEnvelope<ApiDocumentScan>>("DocumentScans/manual", {
      documentType: payload.documentType,
      ...(payload.customerId ? { customerId: payload.customerId } : {}),
    }),

  rescan: (id: string) =>
    http.post<ApiEnvelope<ApiDocumentScan>>(`DocumentScans/${id}/rescan`, undefined, {
      timeout: 120_000,
    }),

  updateFields: (id: string, fields: ApiScanFields) =>
    http.put<ApiEnvelope<ApiDocumentScan>>(`DocumentScans/${id}/fields`, fields),

  remove: (id: string) => http.delete<ApiEnvelope<null>>(`DocumentScans/${id}`),
};
