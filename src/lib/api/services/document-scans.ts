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

/** Display order and REG-free labels. Internal `value` codes stay REG_*. */
export const DOCUMENT_SCAN_TYPE_OPTIONS = [
  {
    value: DOCUMENT_SCAN_TYPES.REG_51,
    label: "Report of Sale – Used Vehicle",
  },
  {
    value: DOCUMENT_SCAN_TYPES.REG_397,
    label: "Application for Registration of New Vehicle",
  },
  {
    value: DOCUMENT_SCAN_TYPES.REG_156,
    label: "Application for Replacement Plates, Stickers, and Documents",
  },
  {
    value: DOCUMENT_SCAN_TYPES.REG_262,
    label: "Vehicle/Vessel Transfer and Reassignment Form",
  },
  {
    value: DOCUMENT_SCAN_TYPES.REG_227,
    label: "Application for Replacement or Transfer of Title",
  },
  {
    value: DOCUMENT_SCAN_TYPES.REG_343,
    label: "Application for Title or Registration",
  },
] as const;

const DOCUMENT_SCAN_LABEL_BY_TYPE = Object.fromEntries(
  DOCUMENT_SCAN_TYPE_OPTIONS.map((o) => [o.value, o.label]),
) as Record<string, string>;

/** Friendly form title without REG numbers. Falls back to a cleaned API label. */
export function getDocumentScanDisplayLabel(
  documentType: string | null | undefined,
  apiLabel?: string | null,
): string {
  const type = documentType?.trim() ?? "";
  if (type && DOCUMENT_SCAN_LABEL_BY_TYPE[type]) {
    return DOCUMENT_SCAN_LABEL_BY_TYPE[type];
  }
  const raw = (apiLabel ?? type).trim();
  if (!raw) return "Document form";
  return raw.replace(/^REG[_\s-]?\d+\s*[—–\-:]?\s*/i, "").trim() || raw;
}

/** Short list-order display label (UI only; not a persisted API value). */
export function formatScanListReference(ordinal: number): string {
  return `SCN-${ordinal}`;
}

const SCAN_DISPLAY_REF_STORAGE_KEY = "dmv.scanDisplayRefs";

/** Remember list-order SCN labels so detail can show the same short ref. */
export function rememberScanDisplayReferences(
  entries: ReadonlyArray<{ id: string; ordinal: number }>,
): void {
  if (typeof window === "undefined" || entries.length === 0) return;
  try {
    const raw = sessionStorage.getItem(SCAN_DISPLAY_REF_STORAGE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    for (const entry of entries) {
      if (!entry.id || entry.ordinal < 1) continue;
      map[entry.id] = entry.ordinal;
    }
    sessionStorage.setItem(SCAN_DISPLAY_REF_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage failures; list still shows short refs.
  }
}

function rememberedScanDisplayOrdinal(id: string | null | undefined): number | null {
  if (typeof window === "undefined" || !id?.trim()) return null;
  try {
    const raw = sessionStorage.getItem(SCAN_DISPLAY_REF_STORAGE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, number>;
    const ordinal = map[id];
    return typeof ordinal === "number" && ordinal > 0 ? ordinal : null;
  } catch {
    return null;
  }
}

/**
 * UI reference label. Prefers backend `referenceNumber`, then list-order ordinal
 * (`SCN-1`…), including a remembered ordinal from the last scans list view.
 * Does not derive a long value from the internal id.
 */
export function getDocumentScanReferenceNumber(
  scan: {
    id?: string | null;
    referenceNumber?: string | null;
  },
  ordinal?: number | null,
): string {
  const fromApi = scan.referenceNumber?.trim();
  if (fromApi) return fromApi;
  const resolved =
    ordinal != null && ordinal > 0
      ? ordinal
      : rememberedScanDisplayOrdinal(scan.id);
  if (resolved != null) return formatScanListReference(resolved);
  if (!scan.id?.trim()) return "Unsaved";
  return "SCN";
}

export interface ApiReg397PurchaserAddressEntry {
  businessSelected: boolean | null;
  residenceSelected: boolean | null;
  address: string | null;
  aptSteNo: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
}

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
  /** Legacy first physical address; prefer purchaserAddresses[]. */
  purchaserPhysicalAddress: string | null;
  purchaserAptSteNo: string | null;
  purchaserCity: string | null;
  purchaserState: string | null;
  purchaserZip: string | null;
  purchaserAddresses: ApiReg397PurchaserAddressEntry[] | null;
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
  passengerVehicleForHireNo: boolean | null;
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
  odometerUponPurchaseInCalifornia: boolean | null;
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
  nrmInd: string | null;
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
  legalOwnerAptSteNo: string | null;
  legalOwnerCity: string | null;
  legalOwnerState: string | null;
  legalOwnerZip: string | null;
  legalOwnerEmail: string | null;
  authorizedAgentTitle: string | null;
  /** Repeatable legal-owner signers; prefer over scalar legalOwnerEmail alone. */
  legalOwners: ApiReg227LegalOwnerEntry[] | null;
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
  powerOfAttorneyGiverPrintName: string | null;
  powerOfAttorneyReceiverPrintName: string | null;
  powerOfAttorneyGiverSignaturePresent: boolean | null;
  powerOfAttorneyReceiverSignaturePresent: boolean | null;
  powerOfAttorneyGiverDate: string | null;
  powerOfAttorneyReceiverDate: string | null;
  powerOfAttorneyGiverEmail: string | null;
  powerOfAttorneyReceiverEmail: string | null;
  evidence: ApiDocumentEvidence[] | null;
}

export interface ApiReg227LegalOwnerEntry {
  printedName: string | null;
  email: string | null;
  /** Checkbox only — never a text signature field. */
  signaturePresent: boolean | null;
}

export interface ApiReg262PartyEntry {
  name: string | null;
  date: string | null;
  phone: string | null;
  email: string | null;
}

export interface ApiReg262Fields {
  dmvDlId: string | null;
  dmvState: string | null;
  dmvTechInitials: string | null;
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
  buyers: ApiReg262PartyEntry[] | null;
  sellers: ApiReg262PartyEntry[] | null;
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

export interface ApiReg343CoOwnerEntry {
  name: string | null;
  driverLicenseOrId: string | null;
  driverLicenseState: string | null;
  andOr: string | null;
}

export interface ApiReg343CertifierEntry {
  printedName: string | null;
  /** Checkbox only — never a text signature field. */
  signaturePresent: boolean | null;
  date: string | null;
  telephoneOrEmail: string | null;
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
  /** Legacy string; prefer vehicleType* booleans in UI. */
  vehicleType: string | null;
  vehicleTypeAuto: boolean | null;
  vehicleTypeCommercial: boolean | null;
  vehicleTypeMotorcycle: boolean | null;
  vehicleTypeOffHighway: boolean | null;
  vehicleTypeTrailerCoach: boolean | null;
  trailerCoachLengthInches: string | null;
  trailerCoachWidthInches: string | null;
  /** For-hire Yes */
  forHire: boolean | null;
  forHireNo: boolean | null;
  /** Heavy commercial Yes */
  heavyCommercial: boolean | null;
  heavyCommercialNo: boolean | null;
  numberOfAxles: string | null;
  unladenWeight: string | null;
  /** Legacy string; prefer weightActual / weightEstimated in UI. */
  weightActualOrEstimated: string | null;
  weightActual: boolean | null;
  weightEstimated: boolean | null;
  buyerFullName: string | null;
  driverLicenseOrId: string | null;
  driverLicenseState: string | null;
  /** Legacy first co-owner scalars; prefer coOwners[]. */
  coOwnerName: string | null;
  coOwnerDriverLicenseOrId: string | null;
  coOwnerAndOr: string | null;
  coOwners: ApiReg343CoOwnerEntry[] | null;
  purchaserPhysicalAddress: string | null;
  purchaserAptSteNo: string | null;
  purchaserCity: string | null;
  purchaserState: string | null;
  purchaserZip: string | null;
  countyOfResidence: string | null;
  equipmentNumber: string | null;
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
  trailerCoachLocation: string | null;
  trailerCoachCity: string | null;
  trailerCoachState: string | null;
  trailerCoachZip: string | null;
  legalOwnerName: string | null;
  electronicLienholderId: string | null;
  legalOwnerAddress: string | null;
  legalOwnerAptSteNo: string | null;
  legalOwnerCity: string | null;
  legalOwnerState: string | null;
  legalOwnerZip: string | null;
  legalOwnerMailingAddress: string | null;
  legalOwnerMailingAptSteNo: string | null;
  legalOwnerMailingCity: string | null;
  legalOwnerMailingState: string | null;
  legalOwnerMailingZip: string | null;
  odometerReading: string | null;
  /** Legacy string; prefer odometerUponPurchaseInCalifornia / odometerAsOfThisDate. */
  odometerContext: string | null;
  odometerUponPurchaseInCalifornia: boolean | null;
  odometerAsOfThisDate: boolean | null;
  /** Legacy string; prefer odometerMiles / odometerKilometers. */
  odometerUnit: string | null;
  odometerMiles: boolean | null;
  odometerKilometers: boolean | null;
  odometerActualMileage: boolean | null;
  odometerNotActualMileage: boolean | null;
  odometerExceedsMechanicalLimits: boolean | null;
  odometerDiscrepancyExplain: string | null;
  dateEnteredCalifornia: string | null;
  dateFirstOperatedCalifornia: string | null;
  dateBecameResident: string | null;
  datePurchasedAcquired: string | null;
  /** Legacy string; prefer purchasedNew / purchasedUsed. */
  purchasedNewOrUsed: string | null;
  purchasedNew: boolean | null;
  purchasedUsed: boolean | null;
  /** Legacy string; prefer purchasedInsideCa / purchasedOutsideCa. */
  purchasedInsideOrOutsideCa: string | null;
  purchasedInsideCa: boolean | null;
  purchasedOutsideCa: boolean | null;
  costPurchase: boolean | null;
  purchasePrice: string | null;
  costGift: boolean | null;
  giftValue: string | null;
  costStatementOfFacts: boolean | null;
  costTrade: boolean | null;
  tradeValue: string | null;
  /** Legacy string; prefer purchasedFrom* booleans. */
  purchasedFrom: string | null;
  purchasedFromDealer: boolean | null;
  purchasedFromPrivateParty: boolean | null;
  purchasedFromDismantler: boolean | null;
  purchasedFromImmediateFamily: boolean | null;
  giftRelationship: string | null;
  bodyModifications: boolean | null;
  bodyModificationsNo: boolean | null;
  revivedJunkOrSalvageCost: string | null;
  outOfStateSalesTaxNa: boolean | null;
  outOfStateSalesTaxYes: boolean | null;
  outOfStateSalesTaxNo: boolean | null;
  outOfStateSalesTaxAmount: string | null;
  outOfStateCommercialVehicle: boolean | null;
  outOfStateNonCommercialAutomobile: boolean | null;
  platesExpiredWillBeWere: boolean | null;
  platesSurrenderedToCaDmv: boolean | null;
  platesDestroyed: boolean | null;
  platesRetained: boolean | null;
  platesReturnedToIssuingState: boolean | null;
  militaryActiveDuty: boolean | null;
  militaryActiveDutyNo: boolean | null;
  militaryLastLicensedActiveDuty: boolean | null;
  militaryLastLicensedActiveDutyNo: boolean | null;
  militaryStationedStateOrCountry: string | null;
  ownerCertifierPrintedName: string | null;
  ownerCertifierSignaturePresent: boolean | null;
  ownerCertifierDate: string | null;
  ownerCertifierTelephoneOrEmail: string | null;
  coOwnerCertifiers: ApiReg343CertifierEntry[] | null;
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
  /** Optional server-generated form/reference number (preferred over id-derived). */
  referenceNumber?: string | null;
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
  /** Optional server-generated form/reference number (preferred over id-derived). */
  referenceNumber?: string | null;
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

export type DocumentScanBatchStatus =
  | "Queued"
  | "Processing"
  | "Completed"
  | "CompletedWithErrors"
  | "Failed";

export type DocumentScanBatchItemStatus = "Pending" | "Processing" | "Done" | "Failed";

export interface ApiDocumentScanBatchItem {
  itemId: string;
  fileName: string;
  status: DocumentScanBatchItemStatus;
  error: string | null;
  documentScanId: string | null;
}

export interface ApiDocumentScanBatch {
  batchId: string;
  status: DocumentScanBatchStatus;
  totalFiles: number;
  processedFiles: number;
  successCount: number;
  failedCount: number;
  items: ApiDocumentScanBatchItem[];
}

export function isDocumentScanBatchInProgress(status: DocumentScanBatchStatus | null | undefined) {
  return status === "Queued" || status === "Processing";
}

export function isDocumentScanBatchTerminal(status: DocumentScanBatchStatus | null | undefined) {
  return (
    status === "Completed" || status === "CompletedWithErrors" || status === "Failed"
  );
}

const ACTIVE_BATCH_STORAGE_KEY = "dmv.documentScans.activeBatchId";

export function getStoredActiveBatchId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(ACTIVE_BATCH_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredActiveBatchId(batchId: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACTIVE_BATCH_STORAGE_KEY, batchId);
  } catch {
    /* ignore quota / private mode */
  }
}

export function clearStoredActiveBatchId() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ACTIVE_BATCH_STORAGE_KEY);
  } catch {
    /* ignore */
  }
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

  createBatch: (files: File[], customerId?: string) => {
    const form = new FormData();
    for (const file of files) {
      form.append("files", file);
    }
    if (customerId) form.append("customerId", customerId);
    return http.post<ApiEnvelope<ApiDocumentScanBatch>>("DocumentScans/batch", form, {
      timeout: 120_000,
    });
  },

  getBatch: (batchId: string) =>
    http.get<ApiEnvelope<ApiDocumentScanBatch>>(`DocumentScans/batch/${batchId}`),

  getActiveBatch: async (): Promise<ApiEnvelope<ApiDocumentScanBatch | null>> => {
    try {
      return await http.get<ApiEnvelope<ApiDocumentScanBatch | null>>(
        "DocumentScans/batch/active",
        { silentError: true },
      );
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (status === 404) {
        return { success: true, message: "", data: null };
      }
      throw err;
    }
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
