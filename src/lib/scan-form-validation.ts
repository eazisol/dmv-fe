import { z } from "zod";
import {
  DOCUMENT_SCAN_TYPES,
  DOCUMENT_SCAN_TYPE_OPTIONS,
  type ApiScanFields,
} from "@/lib/api/services/document-scans";

const ALLOWED_DOCUMENT_TYPES = DOCUMENT_SCAN_TYPE_OPTIONS.map((o) => o.value) as [
  string,
  ...string[],
];

export const createManualScanSchema = z.object({
  documentType: z
    .string()
    .trim()
    .min(1, "Document type is required")
    .refine((v) => ALLOWED_DOCUMENT_TYPES.includes(v), {
      message: "Select a valid document type",
    }),
  customerId: z.string().trim().optional(),
});

export type CreateManualScanValues = z.infer<typeof createManualScanSchema>;

export type ScanFieldErrors = Record<string, string>;

export type ScanValidationResult =
  | { ok: true }
  | { ok: false; message: string; fieldErrors: ScanFieldErrors };

const currentYear = new Date().getFullYear();

const VIN_PATTERN = /^[A-HJ-NPR-Z0-9]{11,17}$/i;
const STATE_PATTERN = /^[A-Z]{2}$/i;
const ZIP_PATTERN = /^\d{5}(-\d{4})?$/;
const YEAR_PATTERN = /^\d{4}$/;
const PLATE_PATTERN = /^[A-Z0-9 -]{1,15}$/i;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const US_DATE = /^\d{1,2}\/\d{1,2}\/\d{2,4}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function trimOrEmpty(value: unknown): string {
  if (value == null) return "";
  return String(value).trim();
}

function parseLooseDate(value: string): Date | null {
  if (ISO_DATE.test(value)) {
    const d = new Date(`${value}T00:00:00`);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (US_DATE.test(value)) {
    const [m, day, y] = value.split("/").map((p) => Number(p));
    const year = y < 100 ? 2000 + y : y;
    const d = new Date(year, m - 1, day);
    if (Number.isNaN(d.getTime())) return null;
    if (d.getMonth() !== m - 1 || d.getDate() !== day) return null;
    return d;
  }
  return null;
}

function parseMoney(value: string): number | null {
  const cleaned = value.replace(/[$,\s]/g, "");
  if (!cleaned) return null;
  if (!/^-?\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

/** Empty/null OK; when filled, run format checks. */
function optString(
  label: string,
  opts?: {
    max?: number;
    check?: (trimmed: string) => string | null;
  },
) {
  return z.union([z.string(), z.null(), z.undefined()]).superRefine((value, ctx) => {
    const trimmed = trimOrEmpty(value);
    if (!trimmed) return;
    if (opts?.max != null && trimmed.length > opts.max) {
      ctx.addIssue({
        code: "custom",
        message: `${label} must be at most ${opts.max} characters`,
      });
      return;
    }
    const err = opts?.check?.(trimmed) ?? null;
    if (err) ctx.addIssue({ code: "custom", message: err });
  });
}

function vinField(label = "VIN") {
  return optString(label, {
    max: 17,
    check: (v) => {
      const normalized = v.replace(/\s/g, "").toUpperCase();
      if (!VIN_PATTERN.test(normalized)) {
        return `${label} must be 11–17 characters (letters/numbers; no I, O, or Q)`;
      }
      return null;
    },
  });
}

function yearField(label = "Year") {
  return optString(label, {
    max: 4,
    check: (v) => {
      if (!YEAR_PATTERN.test(v)) return `${label} must be a 4-digit year`;
      const y = Number(v);
      if (y < 1900 || y > currentYear + 1) {
        return `${label} must be between 1900 and ${currentYear + 1}`;
      }
      return null;
    },
  });
}

function zipField(label = "ZIP") {
  return optString(label, {
    max: 10,
    check: (v) => (ZIP_PATTERN.test(v) ? null : `${label} must be ##### or #####-####`),
  });
}

function stateField(label = "State") {
  return optString(label, {
    max: 2,
    check: (v) => (STATE_PATTERN.test(v) ? null : `${label} must be a 2-letter code`),
  });
}

function plateField(label = "License plate") {
  return optString(label, {
    max: 15,
    check: (v) =>
      PLATE_PATTERN.test(v) ? null : `${label} can only contain letters, numbers, spaces, and hyphens`,
  });
}

function dateField(label: string) {
  return optString(label, {
    max: 32,
    check: (v) => (parseLooseDate(v) ? null : `Enter a valid ${label.toLowerCase()} (MM/DD/YYYY or YYYY-MM-DD)`),
  });
}

function moneyField(label: string) {
  return optString(label, {
    max: 20,
    check: (v) => {
      const n = parseMoney(v);
      if (n == null) return `${label} must be a valid amount`;
      if (n < 0) return `${label} cannot be negative`;
      if (n > 999_999_999) return `${label} is too large`;
      return null;
    },
  });
}

function numericField(label: string, opts?: { max?: number; allowDecimal?: boolean }) {
  return optString(label, {
    max: opts?.max ?? 20,
    check: (v) => {
      const cleaned = v.replace(/,/g, "");
      const ok = opts?.allowDecimal ? /^-?\d+(\.\d+)?$/.test(cleaned) : /^-?\d+$/.test(cleaned);
      if (!ok) return `${label} must be a number`;
      const n = Number(cleaned);
      if (!Number.isFinite(n) || n < 0) return `${label} must be 0 or greater`;
      return null;
    },
  });
}

function phoneField(label = "Phone") {
  return optString(label, {
    max: 30,
    check: (v) => {
      const digits = v.replace(/\D/g, "");
      if (digits.length < 7 || digits.length > 15) {
        return `Enter a valid ${label.toLowerCase()} (7–15 digits)`;
      }
      return null;
    },
  });
}

function emailField(label = "Email") {
  return optString(label, {
    max: 120,
    check: (v) => (EMAIL_PATTERN.test(v) ? null : `Enter a valid ${label.toLowerCase()}`),
  });
}

function textField(label: string, max: number) {
  return optString(label, { max });
}

const nullableBool = z.boolean().nullable().optional();
const evidenceField = z.any().optional().nullable();

const commonOwnerAddress = {
  purchaserPhysicalAddress: textField("Address", 200),
  purchaserAptSteNo: textField("Apt. / Ste. No.", 40),
  purchaserCity: textField("City", 100),
  purchaserState: stateField("State"),
  purchaserZip: zipField("ZIP"),
  purchaserMailingAddress: textField("Mailing address", 200),
  purchaserMailingAptSteNo: textField("Mailing apt", 40),
  purchaserMailingCity: textField("Mailing city", 100),
  purchaserMailingState: stateField("Mailing state"),
  purchaserMailingZip: zipField("Mailing ZIP"),
};

function identityErrors(
  data: {
    vin?: string | null;
    buyerFullName?: string | null;
    licensePlateNumber?: string | null;
    hullIdNumber?: string | null;
    temporaryLicensePlate?: string | null;
  },
  opts?: { allowPlate?: boolean },
): ScanFieldErrors {
  const vin = trimOrEmpty(data.vin);
  const buyer = trimOrEmpty(data.buyerFullName);
  const plate = trimOrEmpty(data.licensePlateNumber || data.temporaryLicensePlate);
  const hull = trimOrEmpty(data.hullIdNumber);
  const hasIdentity = Boolean(vin || buyer || (opts?.allowPlate && (plate || hull)));
  if (hasIdentity) return {};

  const message = opts?.allowPlate
    ? "Enter a VIN, plate, or owner name before saving."
    : "Enter a VIN or buyer/owner name before saving.";

  const errors: ScanFieldErrors = {
    vin: message,
    buyerFullName: message,
  };
  if (opts?.allowPlate) errors.licensePlateNumber = message;
  return errors;
}

const reg397Schema = z
  .object({
    dateFirstSoldAsNew: dateField("Date first sold as new"),
    dateFirstOperated: dateField("Date first operated"),
    temporaryLicensePlate: plateField("Temporary license plate"),
    nrmInd: nullableBool,
    make: textField("Make", 80),
    yearModel: yearField("Year"),
    model: textField("Model", 80),
    bodyType: textField("Body type", 80),
    motivePower: textField("Motive power", 40),
    numberOfAxles: numericField("Number of axles"),
    unladenWeight: numericField("Unladen weight", { allowDecimal: true }),
    vin: vinField(),
    motorcycleEngineNumber: textField("Engine number", 40),
    ohvMcDealersOnly: textField("OHV / MC dealers only", 80),
    lengthInches: numericField("Length", { allowDecimal: true }),
    widthInches: numericField("Width", { allowDecimal: true }),
    gvwr: numericField("GVWR", { allowDecimal: true }),
    countyOfResidence: textField("County", 80),
    buyerFullName: textField("Buyer full name", 200),
    coOwnerAndOr: textField("AND / OR", 20),
    equipmentNumber: textField("Equipment number", 40),
    driverLicenseOrId: textField("Driver license / ID", 40),
    driverLicenseState: stateField("DL state"),
    ...commonOwnerAddress,
    lesseeAddress: textField("Lessee address", 200),
    lesseeAptSteNo: textField("Lessee apt", 40),
    lesseeCity: textField("Lessee city", 100),
    lesseeState: stateField("Lessee state"),
    lesseeZip: zipField("Lessee ZIP"),
    purchaserAddresses: z
      .array(
        z
          .object({
            businessSelected: nullableBool,
            residenceSelected: nullableBool,
            address: textField("Address", 200),
            aptSteNo: textField("Apt. / Ste. No.", 40),
            city: textField("City", 100),
            state: stateField("State"),
            zip: zipField("ZIP"),
          })
          .passthrough(),
      )
      .nullable()
      .optional(),
    passengerVehicleForHire: nullableBool,
    passengerVehicleForHireNo: nullableBool,
    lienholderOrLegalOwner: textField("Lienholder / legal owner", 200),
    lienholderAddress: textField("Lienholder address", 200),
    electronicLienholderId: textField("Electronic lienholder ID", 40),
    soldToDate: dateField("Sold-to date"),
    buyerSignaturePresent: nullableBool,
    costLine: textField("Cost line", 40),
    costLineAOption: textField("Cost line A option", 80),
    costCompleteVehicleSelected: nullableBool,
    costChassisOnlySelected: nullableBool,
    costCabAndChassisSelected: nullableBool,
    costLineBSelected: nullableBool,
    costLineBDescription: textField("Cost line B description", 200),
    datePurchasedAcquired: dateField("Date purchased / acquired"),
    costAmount: moneyField("Cost amount"),
    odometerReading: numericField("Odometer reading", { allowDecimal: true }),
    odometerNotActualMileage: nullableBool,
    odometerExceedsMechanicalLimits: nullableBool,
    odometerUponPurchaseInCalifornia: nullableBool,
    dealerNumber: textField("Dealer number", 40),
    sellerPermitNumber: textField("Seller's permit number", 40),
    odometerDate: dateField("Odometer date"),
    buyerPrintedName: textField("Buyer printed name", 200),
    buyerAddress: textField("Buyer address", 200),
    buyerOdometerSignaturePresent: nullableBool,
    sellerPrintedName: textField("Seller printed name", 200),
    sellerAddress: textField("Seller address", 200),
    sellerOdometerSignaturePresent: nullableBool,
    ohvOnHighwaySelected: nullableBool,
    ohvOffHighwaySelected: nullableBool,
    evidence: evidenceField,
  })
  .passthrough();

const reg51Schema = z
  .object({
    dealNumber: textField("Deal number", 40),
    stockNumber: textField("Stock number", 40),
    custNumber: textField("Customer number", 40),
    dmvFees: moneyField("DMV fees"),
    reportNumber: textField("Report number", 40),
    officeNumber: textField("Office number", 40),
    dateSold: dateField("Date sold"),
    dateOperated: dateField("Date operated"),
    cost: moneyField("Cost"),
    nrmInd: nullableBool,
    temporaryLicensePlate: plateField("Temporary license plate"),
    make: textField("Make", 80),
    yearModel: yearField("Year"),
    model: textField("Model", 80),
    bodyType: textField("Body type", 80),
    motivePower: textField("Motive power", 40),
    numberOfAxles: numericField("Number of axles"),
    unladenWeight: numericField("Unladen weight", { allowDecimal: true }),
    vin: vinField(),
    motorcycleEngineNumber: textField("Engine number", 40),
    lastRegisteredInStateOf: stateField("Last registered state"),
    yearRegistered: yearField("Year registered"),
    licensePlateNumber: plateField("License plate"),
    gvwr: numericField("GVWR", { allowDecimal: true }),
    revivedJunkOrSalvageNumber: textField("Revived junk / salvage number", 40),
    countyOfResidence: textField("County", 80),
    buyerFullName: textField("Buyer full name", 200),
    driverLicenseOrId: textField("Driver license / ID", 40),
    coOwnerAndOr: textField("AND / OR", 20),
    coOwnerLastName: textField("Co-owner last name", 80),
    coOwnerFirstName: textField("Co-owner first name", 80),
    coOwnerMiddleName: textField("Co-owner middle name", 80),
    coOwnerSuffix: textField("Co-owner suffix", 20),
    coOwnerDriverLicenseOrId: textField("Co-owner DL / ID", 40),
    purchaserPhysicalAddress: textField("Address", 200),
    purchaserAptSteNo: textField("Apt. / Ste. No.", 40),
    purchaserCity: textField("City", 100),
    purchaserState: stateField("State"),
    purchaserZip: zipField("ZIP"),
    purchaserMailingAddress: textField("Mailing address", 200),
    purchaserMailingAptSteNo: textField("Mailing apt", 40),
    purchaserMailingCity: textField("Mailing city", 100),
    purchaserMailingState: stateField("Mailing state"),
    purchaserMailingZip: zipField("Mailing ZIP"),
    dealerName: textField("Dealer name", 200),
    authorizedAgentName: textField("Authorized agent", 200),
    dealerAddress: textField("Dealer address", 200),
    dealerCity: textField("Dealer city", 100),
    dealerState: stateField("Dealer state"),
    dealerZip: zipField("Dealer ZIP"),
    dealerNumber: textField("Dealer number", 40),
    sellerPermitNumber: textField("Seller's permit number", 40),
    salespersonNumber: textField("Salesperson number", 40),
    purchaserSignaturePresent: nullableBool,
    purchaserSignatureName: textField("Purchaser signature name", 200),
    lienholder: textField("Lienholder", 200),
    evidence: evidenceField,
  })
  .passthrough();

const reg227Schema = z
  .object({
    replacementTitleSelected: nullableBool,
    transferWithReplacementSelected: nullableBool,
    licensePlateNumber: plateField("License plate"),
    vin: vinField(),
    yearMake: textField("Year / make", 80),
    make: textField("Make", 80),
    yearModel: yearField("Year"),
    buyerFullName: textField("Owner name", 200),
    driverLicenseOrId: textField("Driver license / ID", 40),
    driverLicenseState: stateField("DL state"),
    coOwnerName: textField("Co-owner name", 200),
    coOwnerDriverLicenseOrId: textField("Co-owner DL / ID", 40),
    coOwnerDriverLicenseState: stateField("Co-owner DL state"),
    ...commonOwnerAddress,
    countyOfResidence: textField("County", 80),
    legalOwnerName: textField("Legal owner name", 200),
    legalOwnerAddress: textField("Legal owner address", 200),
    legalOwnerAptSteNo: textField("Legal owner apt", 40),
    legalOwnerCity: textField("Legal owner city", 100),
    legalOwnerState: stateField("Legal owner state"),
    legalOwnerZip: zipField("Legal owner ZIP"),
    legalOwnerEmail: emailField("Legal owner email"),
    legalOwners: z
      .array(
        z
          .object({
            printedName: textField("Printed name", 200),
            email: emailField("Email"),
            signaturePresent: nullableBool,
          })
          .passthrough(),
      )
      .nullable()
      .optional(),
    titleLost: nullableBool,
    titleStolen: nullableBool,
    titleIllegibleMutilated: nullableBool,
    titleNotReceivedFromPriorOwner: nullableBool,
    titleNotReceivedFromDmv: nullableBool,
    section3PrintedName: textField("Sec. 3 printed name", 200),
    section3Date: dateField("Sec. 3 date"),
    section3Phone: phoneField("Sec. 3 phone"),
    section3SignaturePresent: nullableBool,
    section4PrintedName: textField("Sec. 4 printed name", 200),
    section4Date: dateField("Sec. 4 date"),
    section4Phone: phoneField("Sec. 4 phone"),
    section4SignaturePresent: nullableBool,
    powerOfAttorneyGiverPrintName: textField("POA giver print name", 200),
    powerOfAttorneyReceiverPrintName: textField("POA receiver print name", 200),
    powerOfAttorneyGiverSignaturePresent: nullableBool,
    powerOfAttorneyReceiverSignaturePresent: nullableBool,
    powerOfAttorneyGiverDate: dateField("POA giver date"),
    powerOfAttorneyReceiverDate: dateField("POA receiver date"),
    powerOfAttorneyGiverEmail: emailField("POA giver email"),
    powerOfAttorneyReceiverEmail: emailField("POA receiver email"),
    evidence: evidenceField,
  })
  .passthrough();

function reg227ManualChoiceErrors(data: {
  replacementTitleSelected?: boolean | null;
  transferWithReplacementSelected?: boolean | null;
}): ScanFieldErrors {
  if (data.replacementTitleSelected || data.transferWithReplacementSelected) return {};
  const message = "Select replacement title and/or transfer with replacement.";
  return {
    replacementTitleSelected: message,
    transferWithReplacementSelected: message,
  };
}

const reg262Schema = z
  .object({
    vin: vinField(),
    yearModel: yearField("Year"),
    make: textField("Make", 80),
    licensePlateNumber: plateField("License plate"),
    motorcycleEngineNumber: textField("Engine number", 40),
    sellerName: textField("Seller name(s)", 200),
    buyerFullName: textField("Buyer name(s)", 200),
    saleDate: dateField("Sale date"),
    sellingPrice: moneyField("Selling price"),
    giftRelationship: textField("Gift relationship", 80),
    giftValue: moneyField("Gift value"),
    odometerReading: numericField("Odometer reading", { allowDecimal: true }),
    odometerNotActualMileage: nullableBool,
    odometerExceedsMechanicalLimits: nullableBool,
    odometerDiscrepancyExplain: textField("Discrepancy explain", 500),
    buyer1PrintedName: textField("Buyer 1 printed name", 200),
    buyer1DriverLicenseOrId: textField("Buyer 1 DL / ID", 40),
    buyer1Date: dateField("Buyer 1 date"),
    buyer2PrintedName: textField("Buyer 2 printed name", 200),
    buyer2DriverLicenseOrId: textField("Buyer 2 DL / ID", 40),
    buyer2Date: dateField("Buyer 2 date"),
    buyerMailingAddress: textField("Buyer mailing address", 200),
    buyerPhone: phoneField("Buyer phone"),
    sellerPrintedName: textField("Seller printed name", 200),
    sellerDriverLicenseOrDealerId: textField("Seller DL / dealer #", 40),
    sellerDate: dateField("Seller date"),
    sellerMailingAddress: textField("Seller mailing address", 200),
    sellerPhone: phoneField("Seller phone"),
    powerOfAttorneyAppoint: textField("POA appoint", 200),
    powerOfAttorneyFor: textField("POA for", 200),
    evidence: evidenceField,
  })
  .passthrough();

const REG156_REQUEST_KEYS = [
  "requestLicensePlates",
  "requestRegistrationCard",
  "requestYearSticker",
  "requestMonthSticker",
  "requestVesselYearSticker",
  "requestDisabledPersonPlacard",
  "requestPfrSticker",
  "requestTrailerOrOhvIdCard",
  "requestVesselCertificateOfNumber",
  "requestVesselMusselFeeSticker",
  "requestDisabledPersonIdCard",
  "requestPnoCard",
  "requestCvraWeightDecal",
  "requestCvraYearSticker",
] as const;

const REG156_REASON_KEYS = [
  "itemLost",
  "itemStolen",
  "itemDestroyedMutilated",
  "itemNotReceivedFromDmv",
  "itemNotReceivedFromPriorOwner",
  "itemSurrendered",
  "requestingRegistrationCardCurrentAddress",
  "perCvc4467",
] as const;

const reg156Schema = z
  .object({
    licensePlateNumber: plateField("License plate / CF number"),
    make: textField("Make", 80),
    vin: vinField("VIN / Hull ID"),
    yearModel: yearField("Year model"),
    hullIdNumber: textField("Hull ID", 40),
    reproducedForm: textField("Reproduced form", 80),
    disabledPersonPlacardNumber: textField("Disabled person placard number", 40),
    birthDate: dateField("Birth date"),
    engineNumber: textField("Engine number", 40),
    buyerFullName: textField("Owner name", 200),
    driverLicenseOrId: textField("Driver license / ID", 40),
    coOwnerName: textField("Co-owner name", 200),
    coOwnerDriverLicenseOrId: textField("Co-owner DL / ID", 40),
    ...commonOwnerAddress,
    countyOfResidence: textField("County", 80),
    requestLicensePlates: nullableBool,
    requestRegistrationCard: nullableBool,
    requestYearSticker: nullableBool,
    requestMonthSticker: nullableBool,
    requestVesselYearSticker: nullableBool,
    requestDisabledPersonPlacard: nullableBool,
    requestPfrSticker: nullableBool,
    requestTrailerOrOhvIdCard: nullableBool,
    requestVesselCertificateOfNumber: nullableBool,
    requestVesselMusselFeeSticker: nullableBool,
    requestDisabledPersonIdCard: nullableBool,
    requestPnoCard: nullableBool,
    requestCvraWeightDecal: nullableBool,
    requestCvraYearSticker: nullableBool,
    itemLost: nullableBool,
    itemStolen: nullableBool,
    itemDestroyedMutilated: nullableBool,
    itemNotReceivedFromDmv: nullableBool,
    itemNotReceivedFromPriorOwner: nullableBool,
    itemSurrendered: nullableBool,
    platesSurrenderedCount: textField("Plates surrendered count", 10),
    platesSurrenderedOne: nullableBool,
    platesSurrenderedTwo: nullableBool,
    specialPlatesRetained: nullableBool,
    requestingRegistrationCardCurrentAddress: nullableBool,
    perCvc4467: nullableBool,
    itemOtherExplain: textField("Other explain", 500),
    oneLicensePlateMissing: nullableBool,
    twoOrSinglePlateMissing: nullableBool,
    certifierPrintedName: textField("Certifier name", 200),
    certifierTitle: textField("Certifier title", 80),
    certifierSignaturePresent: nullableBool,
    certifierDate: dateField("Certifier date"),
    certifierPhone: phoneField("Certifier phone"),
    certifierEmail: emailField("Certifier email"),
    dmvDlIdOlNumber: textField("DL/ID/OL number", 40),
    dmvDlIdOlCa: nullableBool,
    dmvDlIdOlOutOfState: nullableBool,
    dmvPriorRdfNumber: textField("Prior RDF number", 40),
    dmvPriorRdfCa: nullableBool,
    dmvPriorRdfOutOfState: nullableBool,
    dmvPlatesSurrendered: textField("Plates surrendered", 20),
    dmvTechInitials: textField("Tech initials", 10),
    dmvOffice: textField("Office", 80),
    dmvOfficeDate: dateField("Office date"),
    dmvOfficeId: textField("Office ID", 40),
    evidence: evidenceField,
  })
  .passthrough();

function reg156ManualChoiceErrors(data: Record<string, unknown>): ScanFieldErrors {
  const errors: ScanFieldErrors = {};
  const hasRequest = REG156_REQUEST_KEYS.some((k) => data[k] === true);
  const hasReason =
    REG156_REASON_KEYS.some((k) => data[k] === true) ||
    Boolean(trimOrEmpty(data.itemOtherExplain));

  if (!hasRequest) {
    errors.requestLicensePlates =
      "Select at least one plates / stickers / documents request.";
  }
  if (!hasReason) {
    errors.itemLost =
      "Select a reason the item is being requested (or explain Other).";
  }
  return errors;
}

const reg343CoOwnerEntrySchema = z
  .object({
    name: textField("Co-owner name", 200),
    driverLicenseOrId: textField("Co-owner DL / ID", 40),
    driverLicenseState: stateField("Co-owner state"),
    andOr: textField("AND / OR", 20),
  })
  .passthrough();

const reg343CertifierEntrySchema = z
  .object({
    printedName: textField("Co-owner printed name", 200),
    signaturePresent: nullableBool,
    date: dateField("Co-owner certification date"),
    telephoneOrEmail: textField("Co-owner telephone or email", 120),
  })
  .passthrough();

const reg343Schema = z
  .object({
    vin: vinField("VIN / Hull ID"),
    make: textField("Make", 80),
    yearModel: yearField("Year"),
    fuelType: textField("Fuel type", 40),
    licensePlateNumber: plateField("License plate"),
    modelOrSeries: textField("Model / series", 80),
    bodyType: textField("Body type", 80),
    motorcycleEngineNumber: textField("Engine number", 40),
    vehicleType: textField("Type of vehicle", 80),
    vehicleTypeAuto: nullableBool,
    vehicleTypeCommercial: nullableBool,
    vehicleTypeMotorcycle: nullableBool,
    vehicleTypeOffHighway: nullableBool,
    vehicleTypeTrailerCoach: nullableBool,
    trailerCoachLengthInches: textField("Trailer coach length", 20),
    trailerCoachWidthInches: textField("Trailer coach width", 20),
    forHire: nullableBool,
    forHireNo: nullableBool,
    heavyCommercial: nullableBool,
    heavyCommercialNo: nullableBool,
    numberOfAxles: numericField("Number of axles"),
    unladenWeight: numericField("Unladen weight", { allowDecimal: true }),
    weightActualOrEstimated: textField("Weight actual / estimated", 40),
    weightActual: nullableBool,
    weightEstimated: nullableBool,
    buyerFullName: textField("Owner name", 200),
    driverLicenseOrId: textField("Driver license / ID", 40),
    driverLicenseState: stateField("State"),
    coOwnerName: textField("Co-owner / lessee", 200),
    coOwnerDriverLicenseOrId: textField("Co-owner DL / ID", 40),
    coOwnerAndOr: textField("AND / OR", 20),
    coOwners: z.array(reg343CoOwnerEntrySchema).nullable().optional(),
    purchaserPhysicalAddress: textField("Physical address", 200),
    purchaserAptSteNo: textField("Apt. / Ste. No.", 40),
    purchaserCity: textField("City", 100),
    purchaserState: stateField("State"),
    purchaserZip: zipField("ZIP"),
    countyOfResidence: textField("County", 80),
    equipmentNumber: textField("Equipment #", 40),
    purchaserMailingAddress: textField("Mailing address", 200),
    purchaserMailingAptSteNo: textField("Mailing apt", 40),
    purchaserMailingCity: textField("Mailing city", 100),
    purchaserMailingState: stateField("Mailing state"),
    purchaserMailingZip: zipField("Mailing ZIP"),
    lesseeAddress: textField("Lessee address", 200),
    lesseeAptSteNo: textField("Lessee apt", 40),
    lesseeCity: textField("Lessee city", 100),
    lesseeState: stateField("Lessee state"),
    lesseeZip: zipField("Lessee ZIP"),
    trailerCoachLocation: textField("Trailer coach address", 200),
    trailerCoachCity: textField("Trailer coach city", 100),
    trailerCoachState: stateField("Trailer coach state"),
    trailerCoachZip: zipField("Trailer coach ZIP"),
    legalOwnerName: textField("Legal owner name", 200),
    electronicLienholderId: textField("ELT ID", 40),
    legalOwnerAddress: textField("Legal owner address", 200),
    legalOwnerAptSteNo: textField("Legal owner apt", 40),
    legalOwnerCity: textField("Legal owner city", 100),
    legalOwnerState: stateField("Legal owner state"),
    legalOwnerZip: zipField("Legal owner ZIP"),
    legalOwnerMailingAddress: textField("Legal owner mailing address", 200),
    legalOwnerMailingAptSteNo: textField("Legal owner mailing apt", 40),
    legalOwnerMailingCity: textField("Legal owner mailing city", 100),
    legalOwnerMailingState: stateField("Legal owner mailing state"),
    legalOwnerMailingZip: zipField("Legal owner mailing ZIP"),
    odometerReading: numericField("Odometer reading", { allowDecimal: true }),
    odometerContext: textField("Odometer context", 120),
    odometerUponPurchaseInCalifornia: nullableBool,
    odometerAsOfThisDate: nullableBool,
    odometerUnit: textField("Miles / km", 40),
    odometerMiles: nullableBool,
    odometerKilometers: nullableBool,
    odometerActualMileage: nullableBool,
    odometerNotActualMileage: nullableBool,
    odometerExceedsMechanicalLimits: nullableBool,
    odometerDiscrepancyExplain: textField("Odometer discrepancy", 500),
    dateEnteredCalifornia: dateField("Date entered CA"),
    dateFirstOperatedCalifornia: dateField("Date first operated in CA"),
    dateBecameResident: dateField("Date became resident"),
    datePurchasedAcquired: dateField("Date purchased / acquired"),
    purchasedNewOrUsed: textField("New / used", 20),
    purchasedNew: nullableBool,
    purchasedUsed: nullableBool,
    purchasedInsideOrOutsideCa: textField("Inside / outside CA", 40),
    purchasedInsideCa: nullableBool,
    purchasedOutsideCa: nullableBool,
    costPurchase: nullableBool,
    purchasePrice: moneyField("Purchase price"),
    costGift: nullableBool,
    giftValue: moneyField("Gift value"),
    costStatementOfFacts: nullableBool,
    costTrade: nullableBool,
    tradeValue: moneyField("Trade value"),
    purchasedFrom: textField("Purchased from", 200),
    purchasedFromDealer: nullableBool,
    purchasedFromPrivateParty: nullableBool,
    purchasedFromDismantler: nullableBool,
    purchasedFromImmediateFamily: nullableBool,
    giftRelationship: textField("Relationship", 80),
    bodyModifications: nullableBool,
    bodyModificationsNo: nullableBool,
    revivedJunkOrSalvageCost: moneyField("Revived junk / salvage cost"),
    outOfStateSalesTaxNa: nullableBool,
    outOfStateSalesTaxYes: nullableBool,
    outOfStateSalesTaxNo: nullableBool,
    outOfStateSalesTaxAmount: moneyField("Out-of-state sales tax amount"),
    outOfStateCommercialVehicle: nullableBool,
    outOfStateNonCommercialAutomobile: nullableBool,
    platesExpiredWillBeWere: nullableBool,
    platesSurrenderedToCaDmv: nullableBool,
    platesDestroyed: nullableBool,
    platesRetained: nullableBool,
    platesReturnedToIssuingState: nullableBool,
    militaryActiveDuty: nullableBool,
    militaryActiveDutyNo: nullableBool,
    militaryLastLicensedActiveDuty: nullableBool,
    militaryLastLicensedActiveDutyNo: nullableBool,
    militaryStationedStateOrCountry: textField("Stationed state or country", 80),
    ownerCertifierPrintedName: textField("Owner printed name", 200),
    ownerCertifierSignaturePresent: nullableBool,
    ownerCertifierDate: dateField("Owner certification date"),
    ownerCertifierTelephoneOrEmail: textField("Owner telephone or email", 120),
    coOwnerCertifiers: z.array(reg343CertifierEntrySchema).nullable().optional(),
    evidence: evidenceField,
  })
  .passthrough();

function schemaForDocumentType(documentType: string) {
  switch (documentType) {
    case DOCUMENT_SCAN_TYPES.REG_51:
      return reg51Schema;
    case DOCUMENT_SCAN_TYPES.REG_227:
      return reg227Schema;
    case DOCUMENT_SCAN_TYPES.REG_262:
      return reg262Schema;
    case DOCUMENT_SCAN_TYPES.REG_156:
      return reg156Schema;
    case DOCUMENT_SCAN_TYPES.REG_343:
      return reg343Schema;
    default:
      return reg397Schema;
  }
}

function flattenZodErrors(error: z.ZodError): ScanFieldErrors {
  const fieldErrors: ScanFieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).filter(Boolean).join(".") || "_form";
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}

export function validateScanFields(
  documentType: string,
  fields: ApiScanFields,
  opts?: { isManual?: boolean },
): ScanValidationResult {
  const parsed = schemaForDocumentType(documentType).safeParse(fields);
  const fieldErrors: ScanFieldErrors = parsed.success
    ? {}
    : flattenZodErrors(parsed.error);

  if (opts?.isManual) {
    const identityFields = fields as {
      vin?: string | null;
      buyerFullName?: string | null;
      licensePlateNumber?: string | null;
      hullIdNumber?: string | null;
      temporaryLicensePlate?: string | null;
    };
    const allowPlate =
      documentType === DOCUMENT_SCAN_TYPES.REG_227 ||
      documentType === DOCUMENT_SCAN_TYPES.REG_262 ||
      documentType === DOCUMENT_SCAN_TYPES.REG_156 ||
      documentType === DOCUMENT_SCAN_TYPES.REG_343;

    const extra = {
      ...identityErrors(identityFields, { allowPlate }),
      ...(documentType === DOCUMENT_SCAN_TYPES.REG_227
        ? reg227ManualChoiceErrors(fields as never)
        : {}),
      ...(documentType === DOCUMENT_SCAN_TYPES.REG_156
        ? reg156ManualChoiceErrors(fields as never)
        : {}),
    };
    for (const [key, message] of Object.entries(extra)) {
      if (!fieldErrors[key]) fieldErrors[key] = message;
    }
  }

  if (Object.keys(fieldErrors).length === 0) return { ok: true };

  const message =
    Object.values(fieldErrors)[0] || "Please fix the highlighted fields before saving.";
  return { ok: false, message, fieldErrors };
}

export function firstScanErrorField(fieldErrors: ScanFieldErrors): string | null {
  const keys = Object.keys(fieldErrors);
  return keys[0] ?? null;
}

/** Soft-required field keys shown with an asterisk on manual scan edit. */
export function getScanRequiredFieldKeys(
  documentType: string,
  opts?: { isManual?: boolean },
): ReadonlySet<string> {
  if (!opts?.isManual) return new Set();

  const keys = new Set<string>(["vin", "buyerFullName"]);

  if (
    documentType === DOCUMENT_SCAN_TYPES.REG_227 ||
    documentType === DOCUMENT_SCAN_TYPES.REG_262 ||
    documentType === DOCUMENT_SCAN_TYPES.REG_156 ||
    documentType === DOCUMENT_SCAN_TYPES.REG_343
  ) {
    keys.add("licensePlateNumber");
  }

  if (documentType === DOCUMENT_SCAN_TYPES.REG_227) {
    keys.add("replacementTitleSelected");
    keys.add("transferWithReplacementSelected");
  }

  if (documentType === DOCUMENT_SCAN_TYPES.REG_156) {
    // Representative fields for "at least one request / reason" soft rules.
    keys.add("requestLicensePlates");
    keys.add("itemLost");
  }

  return keys;
}

const KNOWN_SCAN_FIELD_ALIASES: Record<string, string> = {
  vin: "vin",
  vehiclevin: "vin",
  dealernumber: "dealerNumber",
  dealerid: "dealerNumber",
  dealer_number: "dealerNumber",
  dealer_id: "dealerNumber",
};

function normalizeScanFieldKey(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return trimmed;
  const noPrefix = trimmed
    .replace(/^(fields|reg51fields|reg227fields|reg262fields|reg156fields|reg343fields)\./i, "")
    .replace(/^\$\./, "");
  const compact = noPrefix.replace(/[_\-.\s]/g, "").toLowerCase();
  if (KNOWN_SCAN_FIELD_ALIASES[compact]) return KNOWN_SCAN_FIELD_ALIASES[compact];
  if (!noPrefix.includes(".")) {
    return noPrefix.charAt(0).toLowerCase() + noPrefix.slice(1);
  }
  const leaf = noPrefix.split(".").pop() ?? noPrefix;
  return leaf.charAt(0).toLowerCase() + leaf.slice(1);
}

function messageFromUnknown(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (Array.isArray(value)) {
    for (const item of value) {
      const msg = messageFromUnknown(item);
      if (msg) return msg;
    }
    return null;
  }
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    return messageFromUnknown(obj.message ?? obj.error ?? obj.title);
  }
  return null;
}

/**
 * Map backend validation / uniqueness errors onto scan field keys.
 * Supports common ASP.NET / envelope shapes without inventing uniqueness client-side.
 */
export function parseScanApiFieldErrors(err: unknown): ScanFieldErrors {
  const details =
    err && typeof err === "object" && "details" in err
      ? (err as { details?: unknown }).details
      : err;
  if (!details || typeof details !== "object") return {};

  const root = details as Record<string, unknown>;
  const bag =
    (root.errors as unknown) ??
    root.fieldErrors ??
    root.Fields ??
    root.validationErrors ??
    (root.data && typeof root.data === "object"
      ? (root.data as Record<string, unknown>).errors
      : undefined);

  if (!bag || typeof bag !== "object" || Array.isArray(bag)) return {};

  const fieldErrors: ScanFieldErrors = {};
  for (const [rawKey, rawValue] of Object.entries(bag as Record<string, unknown>)) {
    const key = normalizeScanFieldKey(rawKey);
    const message = messageFromUnknown(rawValue);
    if (!key || !message || fieldErrors[key]) continue;
    fieldErrors[key] = message;
  }
  return fieldErrors;
}
