import {
  TypedScanFieldsView,
  type ScanSectionDef,
} from "@/components/scans/ScanTypedFields";
import type {
  ApiReg156Fields,
  ApiReg227Fields,
  ApiReg262Fields,
  ApiReg343Fields,
} from "@/lib/api/services/document-scans";

const REG227_SECTIONS: ScanSectionDef<keyof ApiReg227Fields>[] = [
  {
    title: "Request & vehicle",
    icon: "car",
    fields: [
      { key: "replacementTitleSelected", label: "Replacement title", kind: "bool" },
      { key: "transferWithReplacementSelected", label: "Transfer with replacement", kind: "bool" },
      { key: "licensePlateNumber", label: "License plate", mono: true },
      { key: "vin", label: "VIN", mono: true },
      { key: "yearMake", label: "Year / make" },
      { key: "yearModel", label: "Year" },
      { key: "make", label: "Make" },
    ],
  },
  {
    title: "Registered owner",
    icon: "user",
    fields: [
      { key: "buyerFullName", label: "Owner name" },
      { key: "driverLicenseOrId", label: "Driver license / ID", mono: true },
      { key: "driverLicenseState", label: "DL state" },
      { key: "coOwnerName", label: "Co-owner name" },
      { key: "coOwnerDriverLicenseOrId", label: "Co-owner DL / ID", mono: true },
      { key: "coOwnerDriverLicenseState", label: "Co-owner DL state" },
      { key: "purchaserPhysicalAddress", label: "Physical address" },
      { key: "purchaserAptSteNo", label: "Apt. / Ste. No." },
      { key: "purchaserCity", label: "City" },
      { key: "purchaserState", label: "State" },
      { key: "purchaserZip", label: "Zip" },
      { key: "countyOfResidence", label: "County" },
      { key: "purchaserMailingAddress", label: "Mailing address" },
      { key: "purchaserMailingAptSteNo", label: "Mailing apt" },
      { key: "purchaserMailingCity", label: "Mailing city" },
      { key: "purchaserMailingState", label: "Mailing state" },
      { key: "purchaserMailingZip", label: "Mailing zip" },
    ],
  },
  {
    title: "Legal owner / missing title",
    icon: "file",
    fields: [
      { key: "legalOwnerName", label: "Legal owner name" },
      { key: "legalOwnerAddress", label: "Legal owner address" },
      { key: "titleLost", label: "Title lost", kind: "bool" },
      { key: "titleStolen", label: "Title stolen", kind: "bool" },
      { key: "titleIllegibleMutilated", label: "Illegible / mutilated", kind: "bool" },
      { key: "titleNotReceivedFromPriorOwner", label: "Not received from prior owner", kind: "bool" },
      { key: "titleNotReceivedFromDmv", label: "Not received from DMV", kind: "bool" },
      { key: "section3PrintedName", label: "Sec. 3 printed name" },
      { key: "section3Date", label: "Sec. 3 date" },
      { key: "section3Phone", label: "Sec. 3 phone" },
      { key: "section3SignaturePresent", label: "Sec. 3 signature", kind: "bool" },
      { key: "section4PrintedName", label: "Sec. 4 printed name" },
      { key: "section4Date", label: "Sec. 4 date" },
      { key: "section4Phone", label: "Sec. 4 phone" },
      { key: "section4SignaturePresent", label: "Sec. 4 signature", kind: "bool" },
    ],
  },
];

const REG262_SECTIONS: ScanSectionDef<keyof ApiReg262Fields>[] = [
  {
    title: "Vehicle",
    icon: "car",
    fields: [
      { key: "vin", label: "VIN", mono: true },
      { key: "yearModel", label: "Year" },
      { key: "make", label: "Make" },
      { key: "licensePlateNumber", label: "License plate", mono: true },
      { key: "motorcycleEngineNumber", label: "Engine number" },
    ],
  },
  {
    title: "Bill of sale",
    icon: "file",
    fields: [
      { key: "sellerName", label: "Seller name(s)" },
      { key: "buyerFullName", label: "Buyer name(s)" },
      { key: "saleDate", label: "Sale date" },
      { key: "sellingPrice", label: "Selling price" },
      { key: "giftRelationship", label: "Gift relationship" },
      { key: "giftValue", label: "Gift value" },
    ],
  },
  {
    title: "Odometer",
    icon: "gauge",
    fields: [
      { key: "odometerReading", label: "Odometer reading" },
      { key: "odometerNotActualMileage", label: "Not actual mileage", kind: "bool" },
      { key: "odometerExceedsMechanicalLimits", label: "Exceeds mechanical limits", kind: "bool" },
      { key: "odometerDiscrepancyExplain", label: "Discrepancy explain" },
    ],
  },
  {
    title: "Buyer / seller / POA",
    icon: "user",
    fields: [
      { key: "buyer1PrintedName", label: "Buyer 1 printed name" },
      { key: "buyer1DriverLicenseOrId", label: "Buyer 1 DL / ID", mono: true },
      { key: "buyer1Date", label: "Buyer 1 date" },
      { key: "buyer2PrintedName", label: "Buyer 2 printed name" },
      { key: "buyer2DriverLicenseOrId", label: "Buyer 2 DL / ID", mono: true },
      { key: "buyer2Date", label: "Buyer 2 date" },
      { key: "buyerMailingAddress", label: "Buyer mailing address" },
      { key: "buyerPhone", label: "Buyer phone" },
      { key: "sellerPrintedName", label: "Seller printed name" },
      { key: "sellerDriverLicenseOrDealerId", label: "Seller DL / dealer #", mono: true },
      { key: "sellerDate", label: "Seller date" },
      { key: "sellerMailingAddress", label: "Seller mailing address" },
      { key: "sellerPhone", label: "Seller phone" },
      { key: "powerOfAttorneyAppoint", label: "POA appoint" },
      { key: "powerOfAttorneyFor", label: "POA for" },
    ],
  },
];

const REG156_SECTIONS: ScanSectionDef<keyof ApiReg156Fields>[] = [
  {
    title: "Vehicle",
    icon: "car",
    fields: [
      { key: "licensePlateNumber", label: "License plate / CF number", mono: true },
      { key: "make", label: "Make" },
      { key: "vin", label: "VIN / Hull ID", mono: true, fallbackKey: "hullIdNumber" },
      { key: "yearModel", label: "Year model" },
      { key: "reproducedForm", label: "Reproduced Form" },
      { key: "disabledPersonPlacardNumber", label: "Disabled person placard number" },
      { key: "birthDate", label: "Birth date (if DP placard)" },
      { key: "engineNumber", label: "Engine number (motorcycles only)" },
    ],
  },
  {
    title: "DMV use only",
    icon: "file",
    fields: [
      { key: "dmvDlIdOlNumber", label: "DL/ID/OL number", mono: true },
      { key: "dmvPriorRdfNumber", label: "DL/ID number (if prior RDF)", mono: true },
      { key: "dmvDlIdOlCa", label: "DL/ID/OL — CA", kind: "bool" },
      { key: "dmvPriorRdfCa", label: "Prior RDF — CA", kind: "bool" },
      { key: "dmvDlIdOlOutOfState", label: "DL/ID/OL — O/S", kind: "bool" },
      { key: "dmvPriorRdfOutOfState", label: "Prior RDF — O/S", kind: "bool" },
      { key: "dmvPlatesSurrendered", label: "Number of plates surrendered" },
      { key: "dmvTechInitials", label: "Tech's initials", mono: true },
      { key: "dmvOffice", label: "Office" },
      { key: "dmvOfficeDate", label: "Date" },
      { key: "dmvOfficeId", label: "ID #", mono: true },
    ],
  },
  {
    title: "Section 1 — Registered owner of record",
    icon: "user",
    fields: [
      { key: "buyerFullName", label: "True full name or business name" },
      { key: "driverLicenseOrId", label: "Driver license / ID", mono: true },
      { key: "coOwnerName", label: "Co-owner true full name" },
      { key: "coOwnerDriverLicenseOrId", label: "Co-owner DL / ID", mono: true },
      { key: "purchaserPhysicalAddress", label: "Physical residence or business address" },
      { key: "purchaserAptSteNo", label: "APT/SPACE/STE. #" },
      { key: "purchaserCity", label: "City" },
      { key: "purchaserState", label: "State" },
      { key: "purchaserZip", label: "Zip" },
      { key: "countyOfResidence", label: "County of residence" },
      { key: "purchaserMailingAddress", label: "Mailing address" },
      { key: "purchaserMailingAptSteNo", label: "Mailing APT/SPACE/STE. #" },
      { key: "purchaserMailingCity", label: "Mailing city" },
      { key: "purchaserMailingState", label: "Mailing state" },
      { key: "purchaserMailingZip", label: "Mailing zip" },
    ],
  },
  {
    title: "Section 2 — Plates, stickers, documents request",
    icon: "file",
    layout: "checks",
    checksColumns: 4,
    fields: [
      { key: "requestLicensePlates", label: "License plates", kind: "bool" },
      { key: "requestVesselYearSticker", label: "Vessel (boat) year sticker", kind: "bool" },
      { key: "requestDisabledPersonPlacard", label: "Disabled person placard", kind: "bool" },
      { key: "requestPfrSticker", label: "PFR sticker", kind: "bool" },
      { key: "requestRegistrationCard", label: "Registration card", kind: "bool" },
      { key: "requestVesselCertificateOfNumber", label: "Vessel certificate of number", kind: "bool" },
      { key: "requestDisabledPersonIdCard", label: "Disabled person ID card", kind: "bool" },
      { key: "requestCvraWeightDecal", label: "CVRA weight decal", kind: "bool" },
      { key: "requestYearSticker", label: "Year", kind: "bool" },
      { key: "requestMonthSticker", label: "Month sticker", kind: "bool" },
      { key: "requestPnoCard", label: "Planned non-operation (PNO) card", kind: "bool" },
      { key: "requestCvraYearSticker", label: "CVRA year sticker", kind: "bool" },
      { key: "requestVesselMusselFeeSticker", label: "Vessel mussel fee sticker", kind: "bool" },
      { key: "requestTrailerOrOhvIdCard", label: "Trailer or OHV ID card", kind: "bool" },
    ],
  },
  {
    title: "Section 3 — The item requested was",
    icon: "file",
    layout: "checks",
    checksColumns: 2,
    fields: [
      { key: "itemLost", label: "Lost", kind: "bool" },
      { key: "itemStolen", label: "Stolen", kind: "bool" },
      { key: "itemDestroyedMutilated", label: "Destroyed / mutilated", kind: "bool" },
      { key: "itemNotReceivedFromDmv", label: "Not received from DMV", kind: "bool" },
      { key: "itemNotReceivedFromPriorOwner", label: "Not received from prior owner", kind: "bool" },
      { key: "itemSurrendered", label: "Surrendered", kind: "bool" },
      { key: "platesSurrenderedOne", label: "Number of plates surrendered — One", kind: "bool" },
      { key: "platesSurrenderedTwo", label: "Number of plates surrendered — Two", kind: "bool" },
      { key: "specialPlatesRetained", label: "Special plates retained by owner", kind: "bool" },
      {
        key: "requestingRegistrationCardCurrentAddress",
        label: "Requesting registration card with current address",
        kind: "bool",
      },
      { key: "perCvc4467", label: "Per CVC §4467", kind: "bool" },
      { key: "itemOtherExplain", label: "Other — explain", wide: true },
    ],
  },
  {
    title: "Section 4 — License plate",
    icon: "car",
    layout: "checks",
    checksColumns: 1,
    fields: [
      {
        key: "oneLicensePlateMissing",
        label: "One license plate missing (automobiles / two-plate commercial vehicles / pick-ups)",
        kind: "bool",
      },
      {
        key: "twoOrSinglePlateMissing",
        label:
          "Two license plates missing, or one plate missing (commercial truck tractor, motorcycle, or trailer)",
        kind: "bool",
      },
    ],
  },
  {
    title: "Section 5 — Certification",
    icon: "pen",
    fields: [
      { key: "certifierPrintedName", label: "Print true full name" },
      { key: "certifierTitle", label: "Title (if signing for company)" },
      { key: "certifierPhone", label: "Telephone number" },
      { key: "certifierSignaturePresent", label: "Signature present", kind: "bool" },
      { key: "certifierDate", label: "Date" },
      { key: "certifierEmail", label: "Email" },
    ],
  },
];

const REG343_SECTIONS: ScanSectionDef<keyof ApiReg343Fields>[] = [
  {
    title: "Vehicle",
    icon: "car",
    fields: [
      { key: "vin", label: "VIN / Hull ID", mono: true },
      { key: "make", label: "Make" },
      { key: "yearModel", label: "Year" },
      { key: "fuelType", label: "Fuel type" },
      { key: "licensePlateNumber", label: "License plate", mono: true },
      { key: "modelOrSeries", label: "Model / series" },
      { key: "bodyType", label: "Body type" },
      { key: "motorcycleEngineNumber", label: "Engine number" },
      { key: "vehicleType", label: "Type of vehicle" },
      { key: "forHire", label: "For hire", kind: "bool" },
      { key: "heavyCommercial", label: "Heavy commercial", kind: "bool" },
      { key: "numberOfAxles", label: "Number of axles" },
      { key: "unladenWeight", label: "Unladen weight" },
      { key: "weightActualOrEstimated", label: "Weight actual / estimated" },
    ],
  },
  {
    title: "Owner",
    icon: "user",
    fields: [
      { key: "buyerFullName", label: "Owner name" },
      { key: "driverLicenseOrId", label: "Driver license / ID", mono: true },
      { key: "driverLicenseState", label: "DL state" },
      { key: "coOwnerName", label: "Co-owner / lessee" },
      { key: "coOwnerDriverLicenseOrId", label: "Co-owner DL / ID", mono: true },
      { key: "coOwnerAndOr", label: "AND / OR" },
      { key: "purchaserPhysicalAddress", label: "Physical address" },
      { key: "purchaserAptSteNo", label: "Apt. / Ste. No." },
      { key: "purchaserCity", label: "City" },
      { key: "purchaserState", label: "State" },
      { key: "purchaserZip", label: "Zip" },
      { key: "countyOfResidence", label: "County" },
      { key: "equipmentNumber", label: "Equipment #" },
      { key: "purchaserMailingAddress", label: "Mailing address" },
      { key: "lesseeAddress", label: "Lessee address" },
      { key: "trailerCoachLocation", label: "Trailer coach location" },
    ],
  },
  {
    title: "Legal owner & odometer",
    icon: "file",
    fields: [
      { key: "legalOwnerName", label: "Legal owner name" },
      { key: "electronicLienholderId", label: "ELT ID", mono: true },
      { key: "legalOwnerAddress", label: "Legal owner address" },
      { key: "legalOwnerCity", label: "City" },
      { key: "legalOwnerState", label: "State" },
      { key: "legalOwnerZip", label: "Zip" },
      { key: "odometerReading", label: "Odometer reading" },
      { key: "odometerContext", label: "Odometer context" },
      { key: "odometerUnit", label: "Miles / km" },
      { key: "odometerActualMileage", label: "Actual mileage", kind: "bool" },
      { key: "odometerNotActualMileage", label: "Not actual mileage", kind: "bool" },
      { key: "odometerExceedsMechanicalLimits", label: "Exceeds limits", kind: "bool" },
    ],
  },
  {
    title: "Dates & cost",
    icon: "calendar",
    fields: [
      { key: "dateEnteredCalifornia", label: "Date entered CA" },
      { key: "dateFirstOperatedCalifornia", label: "Date first operated in CA" },
      { key: "dateBecameResident", label: "Date became resident" },
      { key: "datePurchasedAcquired", label: "Date purchased / acquired" },
      { key: "purchasedNewOrUsed", label: "New / used" },
      { key: "purchasedInsideOrOutsideCa", label: "Inside / outside CA" },
      { key: "purchasePrice", label: "Purchase price" },
      { key: "purchasedFrom", label: "Purchased from" },
      { key: "giftValue", label: "Gift value" },
      { key: "tradeValue", label: "Trade value" },
      { key: "bodyModifications", label: "Body modifications", kind: "bool" },
      { key: "revivedJunkOrSalvageCost", label: "Revived junk / salvage cost" },
    ],
  },
];

function asRecord<T extends object>(fields: T | null | undefined) {
  return (fields ?? {}) as Record<string, string | boolean | null | undefined>;
}

type InvalidFieldsProp = ReadonlySet<string> | Record<string, string>;

export function Reg227FieldsView({
  fields,
  editing,
  onChange,
  invalidFields,
  requiredFields,
}: {
  fields: ApiReg227Fields | null | undefined;
  editing: boolean;
  onChange: (key: keyof ApiReg227Fields, value: string | boolean | null) => void;
  invalidFields?: InvalidFieldsProp;
  requiredFields?: ReadonlySet<string>;
}) {
  return (
    <TypedScanFieldsView
      fields={asRecord(fields)}
      editing={editing}
      onChange={onChange}
      sections={REG227_SECTIONS}
      evidence={fields?.evidence}
      invalidFields={invalidFields}
      requiredFields={requiredFields}
    />
  );
}

export function Reg262FieldsView({
  fields,
  editing,
  onChange,
  invalidFields,
  requiredFields,
}: {
  fields: ApiReg262Fields | null | undefined;
  editing: boolean;
  onChange: (key: keyof ApiReg262Fields, value: string | boolean | null) => void;
  invalidFields?: InvalidFieldsProp;
  requiredFields?: ReadonlySet<string>;
}) {
  return (
    <TypedScanFieldsView
      fields={asRecord(fields)}
      editing={editing}
      onChange={onChange}
      sections={REG262_SECTIONS}
      evidence={fields?.evidence}
      invalidFields={invalidFields}
      requiredFields={requiredFields}
    />
  );
}

export function Reg156FieldsView({
  fields,
  editing,
  onChange,
  invalidFields,
  requiredFields,
}: {
  fields: ApiReg156Fields | null | undefined;
  editing: boolean;
  onChange: (key: keyof ApiReg156Fields, value: string | boolean | null) => void;
  invalidFields?: InvalidFieldsProp;
  requiredFields?: ReadonlySet<string>;
}) {
  return (
    <TypedScanFieldsView
      fields={asRecord(fields)}
      editing={editing}
      onChange={onChange}
      sections={REG156_SECTIONS}
      evidence={fields?.evidence}
      invalidFields={invalidFields}
      requiredFields={requiredFields}
    />
  );
}

export function Reg343FieldsView({
  fields,
  editing,
  onChange,
  invalidFields,
  requiredFields,
}: {
  fields: ApiReg343Fields | null | undefined;
  editing: boolean;
  onChange: (key: keyof ApiReg343Fields, value: string | boolean | null) => void;
  invalidFields?: InvalidFieldsProp;
  requiredFields?: ReadonlySet<string>;
}) {
  return (
    <TypedScanFieldsView
      fields={asRecord(fields)}
      editing={editing}
      onChange={onChange}
      sections={REG343_SECTIONS}
      evidence={fields?.evidence}
      invalidFields={invalidFields}
      requiredFields={requiredFields}
    />
  );
}
