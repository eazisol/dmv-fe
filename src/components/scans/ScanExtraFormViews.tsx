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
      { key: "licensePlateNumber", label: "License plate", mono: true },
      { key: "make", label: "Make" },
      { key: "vin", label: "VIN", mono: true },
      { key: "yearModel", label: "Year" },
      { key: "hullIdNumber", label: "Hull ID" },
      { key: "disabledPersonPlacardNumber", label: "DP placard #" },
      { key: "engineNumber", label: "Engine number" },
    ],
  },
  {
    title: "Registered owner",
    icon: "user",
    fields: [
      { key: "buyerFullName", label: "Owner name" },
      { key: "driverLicenseOrId", label: "Driver license / ID", mono: true },
      { key: "coOwnerName", label: "Co-owner name" },
      { key: "coOwnerDriverLicenseOrId", label: "Co-owner DL / ID", mono: true },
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
    title: "Request & reason",
    icon: "file",
    fields: [
      { key: "requestLicensePlates", label: "License plates", kind: "bool" },
      { key: "requestRegistrationCard", label: "Registration card", kind: "bool" },
      { key: "requestYearSticker", label: "Year sticker", kind: "bool" },
      { key: "requestMonthSticker", label: "Month sticker", kind: "bool" },
      { key: "requestVesselYearSticker", label: "Vessel year sticker", kind: "bool" },
      { key: "requestDisabledPersonPlacard", label: "DP placard", kind: "bool" },
      { key: "requestPfrSticker", label: "PFR sticker", kind: "bool" },
      { key: "requestTrailerOrOhvIdCard", label: "Trailer / OHV ID", kind: "bool" },
      { key: "itemLost", label: "Lost", kind: "bool" },
      { key: "itemStolen", label: "Stolen", kind: "bool" },
      { key: "itemDestroyedMutilated", label: "Destroyed / mutilated", kind: "bool" },
      { key: "itemNotReceivedFromDmv", label: "Not received from DMV", kind: "bool" },
      { key: "itemNotReceivedFromPriorOwner", label: "Not received from prior owner", kind: "bool" },
      { key: "platesSurrenderedCount", label: "Plates surrendered #" },
    ],
  },
  {
    title: "Certification",
    icon: "pen",
    fields: [
      { key: "certifierPrintedName", label: "Printed name" },
      { key: "certifierSignaturePresent", label: "Signature present", kind: "bool" },
      { key: "certifierDate", label: "Date" },
      { key: "certifierPhone", label: "Phone" },
      { key: "certifierEmail", label: "Email" },
    ],
  },
];

const REG343_SECTIONS: ScanSectionDef<keyof ApiReg343Fields>[] = [
  {
    title: "Vehicle",
    icon: "car",
    fields: [
      { key: "vin", label: "VIN", mono: true },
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

export function Reg227FieldsView({
  fields,
  editing,
  onChange,
}: {
  fields: ApiReg227Fields | null | undefined;
  editing: boolean;
  onChange: (key: keyof ApiReg227Fields, value: string | boolean | null) => void;
}) {
  return (
    <TypedScanFieldsView
      fields={asRecord(fields)}
      editing={editing}
      onChange={onChange}
      sections={REG227_SECTIONS}
      evidence={fields?.evidence}
    />
  );
}

export function Reg262FieldsView({
  fields,
  editing,
  onChange,
}: {
  fields: ApiReg262Fields | null | undefined;
  editing: boolean;
  onChange: (key: keyof ApiReg262Fields, value: string | boolean | null) => void;
}) {
  return (
    <TypedScanFieldsView
      fields={asRecord(fields)}
      editing={editing}
      onChange={onChange}
      sections={REG262_SECTIONS}
      evidence={fields?.evidence}
    />
  );
}

export function Reg156FieldsView({
  fields,
  editing,
  onChange,
}: {
  fields: ApiReg156Fields | null | undefined;
  editing: boolean;
  onChange: (key: keyof ApiReg156Fields, value: string | boolean | null) => void;
}) {
  return (
    <TypedScanFieldsView
      fields={asRecord(fields)}
      editing={editing}
      onChange={onChange}
      sections={REG156_SECTIONS}
      evidence={fields?.evidence}
    />
  );
}

export function Reg343FieldsView({
  fields,
  editing,
  onChange,
}: {
  fields: ApiReg343Fields | null | undefined;
  editing: boolean;
  onChange: (key: keyof ApiReg343Fields, value: string | boolean | null) => void;
}) {
  return (
    <TypedScanFieldsView
      fields={asRecord(fields)}
      editing={editing}
      onChange={onChange}
      sections={REG343_SECTIONS}
      evidence={fields?.evidence}
    />
  );
}
