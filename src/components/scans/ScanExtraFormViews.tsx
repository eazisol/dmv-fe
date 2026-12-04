import { Car, FileText, UserRound } from "lucide-react";
import {
  ScanDossierSection,
  ScanEvidenceSection,
  ScanField,
  TypedScanFieldsView,
  type ScanSectionDef,
} from "@/components/scans/ScanTypedFields";
import { Button } from "@/components/ui/button";
import type {
  ApiReg156Fields,
  ApiReg227Fields,
  ApiReg227LegalOwnerEntry,
  ApiReg262Fields,
  ApiReg262PartyEntry,
  ApiReg343CertifierEntry,
  ApiReg343CoOwnerEntry,
  ApiReg343Fields,
} from "@/lib/api/services/document-scans";
import { emptyReg227LegalOwnerEntry } from "@/lib/reg227-fields";
import {
  clearOtherVehicleTypes,
  emptyReg343CertifierEntry,
  emptyReg343CoOwnerEntry,
  parseCoOwnerAndOr,
  REG343_VEHICLE_TYPE_OPTIONS,
  serializeCoOwnerAndOr,
  type Reg343VehicleTypeKey,
} from "@/lib/reg343-fields";
import { cn } from "@/lib/utils";

type Reg227FlatKey = Exclude<keyof ApiReg227Fields, "legalOwners" | "evidence">;

type Reg262FlatKey = Exclude<
  keyof ApiReg262Fields,
  "buyers" | "sellers" | "evidence"
>;

const emptyPartyEntry = (): ApiReg262PartyEntry => ({
  name: null,
  date: null,
  phone: null,
  email: null,
});

const REG227_SECTIONS: ScanSectionDef<Reg227FlatKey>[] = [
  {
    title: "Request & vehicle",
    icon: "car",
    fields: [
      { key: "replacementTitleSelected", label: "Replacement title", kind: "bool" },
      { key: "transferWithReplacementSelected", label: "Transfer with replacement", kind: "bool" },
      { key: "licensePlateNumber", label: "License plate", mono: true },
      { key: "vin", label: "VIN", mono: true },
      { key: "yearMake", label: "Year / make" },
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
    title: "Section 2 — Legal Owner",
    icon: "file",
    fields: [
      {
        key: "legalOwnerName",
        label: "Name of Bank/Finance Company/Individual",
      },
      { key: "legalOwnerAddress", label: "Business/Residence Address" },
      { key: "legalOwnerAptSteNo", label: "Apt/Space/Ste #" },
      { key: "legalOwnerCity", label: "City" },
      { key: "legalOwnerState", label: "State" },
      { key: "legalOwnerZip", label: "ZIP" },
      {
        key: "authorizedAgentTitle",
        label: "Title of authorized agent signing for company",
      },
    ],
  },
  {
    title: "Legal owner / missing title",
    icon: "file",
    fields: [
      { key: "titleLost", label: "Lost", kind: "bool" },
      { key: "titleStolen", label: "Stolen", kind: "bool" },
      { key: "titleIllegibleMutilated", label: "Illegible / mutilated", kind: "bool" },
      { key: "titleNotReceivedFromPriorOwner", label: "Not received from prior owner", kind: "bool" },
      { key: "titleNotReceivedFromDmv", label: "Not received from DMV", kind: "bool" },
      { key: "section3PrintedName", label: "Sec. 3 printed name" },
      { key: "section3Date", label: "Sec. 3 date", kind: "date" },
      { key: "section3Phone", label: "Sec. 3 phone" },
      { key: "section3SignaturePresent", label: "Sec. 3 signature", kind: "bool" },
      { key: "section4PrintedName", label: "Sec. 4 printed name" },
      { key: "section4Date", label: "Sec. 4 date", kind: "date" },
      { key: "section4Phone", label: "Sec. 4 phone" },
      { key: "section4SignaturePresent", label: "Sec. 4 signature", kind: "bool" },
    ],
  },
];

const REG262_SECTIONS: ScanSectionDef<Reg262FlatKey>[] = [
  {
    title: "DMV Use Only",
    icon: "file",
    fields: [
      { key: "dmvDlId", label: "DL/ID", mono: true },
      { key: "dmvState", label: "State" },
      { key: "dmvTechInitials", label: "Tech Initial", mono: true },
    ],
  },
  {
    title: "Vehicle",
    icon: "car",
    fields: [
      { key: "vin", label: "VIN", mono: true },
      { key: "yearModel", label: "Year", kind: "number", numberMode: "int" },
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
      { key: "saleDate", label: "Sale date", kind: "date" },
      { key: "sellingPrice", label: "Selling price", kind: "number" },
      { key: "giftRelationship", label: "Gift relationship" },
      { key: "giftValue", label: "Gift value", kind: "number" },
    ],
  },
  {
    title: "Odometer",
    icon: "gauge",
    fields: [
      { key: "odometerReading", label: "Odometer reading", kind: "number" },
      { key: "odometerNotActualMileage", label: "Not actual mileage", kind: "bool" },
      { key: "odometerExceedsMechanicalLimits", label: "Exceeds mechanical limits", kind: "bool" },
      { key: "odometerDiscrepancyExplain", label: "Discrepancy explain" },
    ],
  },
  {
    title: "Buyer / seller",
    icon: "user",
    fields: [
      { key: "buyer1PrintedName", label: "Buyer 1 printed name" },
      { key: "buyer1DriverLicenseOrId", label: "Buyer 1 DL / ID", mono: true },
      { key: "buyer1Date", label: "Buyer 1 date", kind: "date" },
      { key: "buyer2PrintedName", label: "Buyer 2 printed name" },
      { key: "buyer2DriverLicenseOrId", label: "Buyer 2 DL / ID", mono: true },
      { key: "buyer2Date", label: "Buyer 2 date", kind: "date" },
      { key: "buyerMailingAddress", label: "Buyer mailing address" },
      { key: "buyerPhone", label: "Buyer phone" },
      { key: "sellerPrintedName", label: "Seller printed name" },
      { key: "sellerDriverLicenseOrDealerId", label: "Seller DL / dealer #", mono: true },
      { key: "sellerDate", label: "Seller date", kind: "date" },
      { key: "sellerMailingAddress", label: "Seller mailing address" },
      { key: "sellerPhone", label: "Seller phone" },
    ],
  },
];

type Reg156FlatKey = Exclude<keyof ApiReg156Fields, "evidence">;

const REG156_TOP_SECTIONS: ScanSectionDef<Reg156FlatKey>[] = [
  {
    title: "Vehicle",
    icon: "car",
    fields: [
      { key: "licensePlateNumber", label: "License plate / CF number", mono: true },
      { key: "make", label: "Make" },
      { key: "vin", label: "VIN / Hull ID", mono: true, fallbackKey: "hullIdNumber" },
      { key: "disabledPersonPlacardNumber", label: "Disabled person placard number" },
      { key: "birthDate", label: "Birth date (if DP placard)", kind: "date" },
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
      {
        key: "dmvPlatesSurrendered",
        label: "Number of plates surrendered",
        kind: "number",
        numberMode: "int",
      },
      { key: "dmvTechInitials", label: "Tech's initials", mono: true },
      { key: "dmvOffice", label: "Office" },
      { key: "dmvOfficeDate", label: "Date", kind: "date" },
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
];

const REG156_SECTION3_BEFORE: ScanSectionDef<Reg156FlatKey>["fields"] = [
  { key: "itemLost", label: "Lost", kind: "bool" },
  { key: "itemStolen", label: "Stolen", kind: "bool" },
  { key: "itemDestroyedMutilated", label: "Destroyed / mutilated", kind: "bool" },
  { key: "itemNotReceivedFromDmv", label: "Not received from DMV", kind: "bool" },
  { key: "itemNotReceivedFromPriorOwner", label: "Not received from prior owner", kind: "bool" },
];

const REG156_SECTION3_AFTER: ScanSectionDef<Reg156FlatKey>["fields"] = [
  { key: "specialPlatesRetained", label: "Special plates retained by owner", kind: "bool" },
  {
    key: "requestingRegistrationCardCurrentAddress",
    label: "Requesting registration card with current address",
    kind: "bool",
  },
  { key: "perCvc4467", label: "Per CVC §4467", kind: "bool" },
  { key: "itemOtherExplain", label: "Other — explain", wide: true },
];

const REG156_BOTTOM_SECTIONS: ScanSectionDef<Reg156FlatKey>[] = [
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
      { key: "certifierDate", label: "Date", kind: "date" },
      { key: "certifierEmail", label: "Email" },
    ],
  },
];

type Reg343FlatKey = Exclude<
  keyof ApiReg343Fields,
  "evidence" | "coOwners" | "coOwnerCertifiers"
>;

const REG343_VEHICLE_SECTION: ScanSectionDef<Reg343FlatKey>[] = [
  {
    title: "Section 1 — Vehicle Information",
    icon: "car",
    fields: [
      { key: "vin", label: "Vehicle Identification Number", mono: true },
      { key: "make", label: "Vehicle Make" },
      { key: "yearModel", label: "Year Model", kind: "number", numberMode: "int" },
      { key: "fuelType", label: "Fuel Type" },
      { key: "licensePlateNumber", label: "California License Plate Number", mono: true },
      { key: "modelOrSeries", label: "Model or Series" },
      { key: "bodyType", label: "Body Type Model" },
      { key: "motorcycleEngineNumber", label: "Motorcycle Engine Number" },
    ],
  },
];

const REG343_OWNER_SECTION: ScanSectionDef<Reg343FlatKey>[] = [
  {
    title: "Section 2 — Owner Information",
    icon: "user",
    fields: [
      { key: "buyerFullName", label: "True Full Name of Owner" },
      { key: "driverLicenseOrId", label: "Driver License/ID Card Number", mono: true },
      { key: "driverLicenseState", label: "State" },
    ],
  },
];

const REG343_OWNER_ADDRESS_SECTION: ScanSectionDef<Reg343FlatKey>[] = [
  {
    title: "Owner Addresses",
    icon: "user",
    fields: [
      { key: "purchaserPhysicalAddress", label: "Physical Residence or Business Address" },
      { key: "purchaserAptSteNo", label: "Apt/Space/Ste. No." },
      { key: "purchaserCity", label: "City" },
      { key: "purchaserState", label: "State" },
      { key: "purchaserZip", label: "ZIP Code" },
      { key: "countyOfResidence", label: "County of Residence" },
      { key: "equipmentNumber", label: "Equipment Number" },
      { key: "purchaserMailingAddress", label: "Mailing Address" },
      { key: "purchaserMailingAptSteNo", label: "Apt/Space/Ste. No." },
      { key: "purchaserMailingCity", label: "City" },
      { key: "purchaserMailingState", label: "State" },
      { key: "purchaserMailingZip", label: "ZIP Code" },
      { key: "lesseeAddress", label: "Lessee Address" },
      { key: "lesseeAptSteNo", label: "Apt/Space/Ste. No." },
      { key: "lesseeCity", label: "City" },
      { key: "lesseeState", label: "State" },
      { key: "lesseeZip", label: "ZIP Code" },
      { key: "trailerCoachLocation", label: "Trailer Coach Address" },
      { key: "trailerCoachCity", label: "City" },
      { key: "trailerCoachState", label: "State" },
      { key: "trailerCoachZip", label: "ZIP Code" },
    ],
  },
];

const REG343_LEGAL_OWNER_SECTION: ScanSectionDef<Reg343FlatKey>[] = [
  {
    title: "Section 3 — Legal Owner",
    icon: "file",
    fields: [
      {
        key: "legalOwnerName",
        label: "True Full Name of Bank/Finance Company or Individual",
      },
      { key: "electronicLienholderId", label: "Electronic Lienholder ID No.", mono: true },
      { key: "legalOwnerAddress", label: "Physical Residence or Business Address" },
      { key: "legalOwnerAptSteNo", label: "Apt/Space/Ste. No." },
      { key: "legalOwnerCity", label: "City" },
      { key: "legalOwnerState", label: "State" },
      { key: "legalOwnerZip", label: "ZIP Code" },
      { key: "legalOwnerMailingAddress", label: "Mailing Address" },
      { key: "legalOwnerMailingAptSteNo", label: "Apt/Space/Ste. No." },
      { key: "legalOwnerMailingCity", label: "City" },
      { key: "legalOwnerMailingState", label: "State" },
      { key: "legalOwnerMailingZip", label: "ZIP Code" },
    ],
  },
];

const REG343_DATE_SECTION: ScanSectionDef<Reg343FlatKey>[] = [
  {
    title: "Section 5 — Date Information",
    icon: "calendar",
    fields: [
      {
        key: "dateEnteredCalifornia",
        label: "Date vehicle entered/will enter California",
        kind: "date",
      },
      {
        key: "dateFirstOperatedCalifornia",
        label: "Date vehicle first operated in California",
        kind: "date",
      },
      {
        key: "dateBecameResident",
        label:
          "Date you went to work in California / obtained CA driver license / became resident",
        kind: "date",
      },
      {
        key: "datePurchasedAcquired",
        label: "Date vehicle was purchased or acquired",
        kind: "date",
      },
    ],
  },
];

type InvalidFieldsProp = ReadonlySet<string> | Record<string, string>;

function asRecord<T extends object>(fields: T | null | undefined) {
  return (fields ?? {}) as Record<string, string | boolean | null | undefined>;
}

function asReg343FlatRecord(fields: ApiReg343Fields | null | undefined) {
  if (!fields) return {};
  const { coOwners: _c, coOwnerCertifiers: _cc, evidence: _e, ...rest } = fields;
  return rest as Record<string, string | boolean | null | undefined>;
}

function fieldInvalid(
  invalidFields: InvalidFieldsProp | undefined,
  key: string,
): boolean {
  if (!invalidFields) return false;
  if (invalidFields instanceof Set) return invalidFields.has(key);
  return Boolean((invalidFields as Record<string, string>)[key]);
}

function fieldRequired(requiredFields: ReadonlySet<string> | undefined, key: string) {
  return requiredFields?.has(key) ?? false;
}

function asReg227FlatRecord(fields: ApiReg227Fields | null | undefined) {
  if (!fields) return {};
  const { legalOwners: _l, evidence: _e, ...rest } = fields;
  return rest as Record<string, string | boolean | null | undefined>;
}

function ensureReg227LegalOwners(
  entries: ApiReg227LegalOwnerEntry[] | null | undefined,
  editing: boolean,
): ApiReg227LegalOwnerEntry[] {
  if (entries && entries.length > 0) return entries;
  return editing ? [emptyReg227LegalOwnerEntry()] : [];
}

function Reg227LegalOwnerList({
  entries,
  editing,
  onChange,
}: {
  entries: ApiReg227LegalOwnerEntry[];
  editing: boolean;
  onChange: (next: ApiReg227LegalOwnerEntry[]) => void;
}) {
  const updateEntry = (
    index: number,
    key: keyof ApiReg227LegalOwnerEntry,
    value: string | boolean | null,
  ) => {
    onChange(entries.map((entry, i) => (i === index ? { ...entry, [key]: value } : entry)));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-[13px] font-semibold tracking-[0.04em] text-foreground/90">
          Legal Owners
        </h4>
        {editing ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange([...entries, emptyReg227LegalOwnerEntry()])}
          >
            Add Owner
          </Button>
        ) : null}
      </div>
      {!editing && entries.length === 0 ? (
        <div className="text-[12px] text-muted-foreground">—</div>
      ) : null}
      {entries.map((entry, index) => (
        <div
          key={`legal-owner-${index}`}
          className="space-y-3 rounded-lg border border-border/60 bg-muted/20 p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Owner {index + 1}
            </div>
            {editing && entries.length > 1 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-muted-foreground"
                onClick={() => onChange(entries.filter((_, i) => i !== index))}
              >
                Remove
              </Button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3">
            <ScanField
              label="Printed Name"
              value={entry.printedName}
              editing={editing}
              wide
              onChange={(v) =>
                updateEntry(
                  index,
                  "printedName",
                  typeof v === "string" ? v : v == null ? null : String(v),
                )
              }
            />
            <ScanField
              label="Email"
              value={entry.email}
              editing={editing}
              onChange={(v) =>
                updateEntry(
                  index,
                  "email",
                  typeof v === "string" ? v : v == null ? null : String(v),
                )
              }
            />
            <ScanField
              label="Signature"
              value={entry.signaturePresent ?? false}
              editing={editing}
              kind="bool"
              onChange={(v) => updateEntry(index, "signaturePresent", v === true)}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function asReg262FlatRecord(fields: ApiReg262Fields | null | undefined) {
  if (!fields) return {};
  const { buyers: _b, sellers: _s, evidence: _e, ...rest } = fields;
  return rest as Record<string, string | boolean | null | undefined>;
}

function ensureParties(
  entries: ApiReg262PartyEntry[] | null | undefined,
  editing: boolean,
): ApiReg262PartyEntry[] {
  if (entries && entries.length > 0) return entries;
  return editing ? [emptyPartyEntry()] : [];
}

function Reg262PartyList({
  title,
  addLabel,
  entries,
  editing,
  onChange,
}: {
  title: string;
  addLabel: string;
  entries: ApiReg262PartyEntry[];
  editing: boolean;
  onChange: (next: ApiReg262PartyEntry[]) => void;
}) {
  const updateEntry = (index: number, key: keyof ApiReg262PartyEntry, value: string | null) => {
    onChange(
      entries.map((entry, i) => (i === index ? { ...entry, [key]: value } : entry)),
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-[13px] font-semibold tracking-[0.04em] text-foreground/90">{title}</h4>
        {editing ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange([...entries, emptyPartyEntry()])}
          >
            {addLabel}
          </Button>
        ) : null}
      </div>
      {!editing && entries.length === 0 ? (
        <div className="text-[12px] text-muted-foreground">—</div>
      ) : null}
      {entries.map((entry, index) => (
        <div
          key={`${title}-${index}`}
          className="space-y-3 rounded-lg border border-border/60 bg-muted/20 p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              {title.replace(/s$/, "")} {index + 1}
            </div>
            {editing && entries.length > 1 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-muted-foreground"
                onClick={() => onChange(entries.filter((_, i) => i !== index))}
              >
                Remove
              </Button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            <ScanField
              label="Name"
              value={entry.name}
              editing={editing}
              onChange={(v) =>
                updateEntry(index, "name", typeof v === "string" ? v : v == null ? null : String(v))
              }
            />
            <ScanField
              label="Date"
              value={entry.date}
              editing={editing}
              kind="date"
              onChange={(v) =>
                updateEntry(index, "date", typeof v === "string" ? v : v == null ? null : String(v))
              }
            />
            <ScanField
              label="Phone Number"
              value={entry.phone}
              editing={editing}
              onChange={(v) =>
                updateEntry(index, "phone", typeof v === "string" ? v : v == null ? null : String(v))
              }
            />
            <ScanField
              label="Email Address"
              value={entry.email}
              editing={editing}
              onChange={(v) =>
                updateEntry(index, "email", typeof v === "string" ? v : v == null ? null : String(v))
              }
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Reg227FieldsView({
  fields,
  editing,
  onChange,
  invalidFields,
  requiredFields,
}: {
  fields: ApiReg227Fields | null | undefined;
  editing: boolean;
  onChange: (
    key: keyof ApiReg227Fields,
    value: string | boolean | null | ApiReg227LegalOwnerEntry[],
  ) => void;
  invalidFields?: InvalidFieldsProp;
  requiredFields?: ReadonlySet<string>;
}) {
  const legalOwners = ensureReg227LegalOwners(fields?.legalOwners, editing);
  const flatOnChange = (key: string, value: string | boolean | null) => {
    onChange(key as keyof ApiReg227Fields, value);
  };
  const beforeMissing = REG227_SECTIONS.filter(
    (s) => s.title !== "Legal owner / missing title",
  );
  const missingTitle = REG227_SECTIONS.filter(
    (s) => s.title === "Legal owner / missing title",
  );

  return (
    <div className="space-y-4">
      <TypedScanFieldsView
        fields={asReg227FlatRecord(fields)}
        editing={editing}
        onChange={flatOnChange}
        sections={beforeMissing}
        invalidFields={invalidFields}
        requiredFields={requiredFields}
      />

      <TypedScanFieldsView
        fields={asReg227FlatRecord(fields)}
        editing={editing}
        onChange={flatOnChange}
        sections={missingTitle}
        invalidFields={invalidFields}
        requiredFields={requiredFields}
      />

      <Reg227LegalOwnerList
        entries={legalOwners}
        editing={editing}
        onChange={(next) => onChange("legalOwners", next)}
      />

      <ScanDossierSection title="Power of Attorney" icon={<UserRound className="h-3.5 w-3.5" />}>
        <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          <ScanField
            label="Giver Print Name"
            value={fields?.powerOfAttorneyGiverPrintName}
            editing={editing}
            wide
            onChange={(v) =>
              onChange(
                "powerOfAttorneyGiverPrintName",
                typeof v === "string" ? v : v == null ? null : String(v),
              )
            }
          />
          <ScanField
            label="Receiver Print Name"
            value={fields?.powerOfAttorneyReceiverPrintName}
            editing={editing}
            wide
            onChange={(v) =>
              onChange(
                "powerOfAttorneyReceiverPrintName",
                typeof v === "string" ? v : v == null ? null : String(v),
              )
            }
          />
          <ScanField
            label="Giver Signature"
            value={fields?.powerOfAttorneyGiverSignaturePresent ?? false}
            editing={editing}
            kind="bool"
            onChange={(v) => onChange("powerOfAttorneyGiverSignaturePresent", v)}
          />
          <ScanField
            label="Receiver Signature"
            value={fields?.powerOfAttorneyReceiverSignaturePresent ?? false}
            editing={editing}
            kind="bool"
            onChange={(v) => onChange("powerOfAttorneyReceiverSignaturePresent", v)}
          />
          <ScanField
            label="Giver Date"
            value={fields?.powerOfAttorneyGiverDate}
            editing={editing}
            kind="date"
            onChange={(v) =>
              onChange(
                "powerOfAttorneyGiverDate",
                typeof v === "string" ? v : v == null ? null : String(v),
              )
            }
          />
          <ScanField
            label="Receiver Date"
            value={fields?.powerOfAttorneyReceiverDate}
            editing={editing}
            kind="date"
            onChange={(v) =>
              onChange(
                "powerOfAttorneyReceiverDate",
                typeof v === "string" ? v : v == null ? null : String(v),
              )
            }
          />
          <ScanField
            label="Giver Email Address"
            value={fields?.powerOfAttorneyGiverEmail}
            editing={editing}
            onChange={(v) =>
              onChange(
                "powerOfAttorneyGiverEmail",
                typeof v === "string" ? v : v == null ? null : String(v),
              )
            }
          />
          <ScanField
            label="Receiver Email Address"
            value={fields?.powerOfAttorneyReceiverEmail}
            editing={editing}
            onChange={(v) =>
              onChange(
                "powerOfAttorneyReceiverEmail",
                typeof v === "string" ? v : v == null ? null : String(v),
              )
            }
          />
        </div>
      </ScanDossierSection>

      <ScanEvidenceSection evidence={fields?.evidence} />
    </div>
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
  onChange: (
    key: keyof ApiReg262Fields,
    value: string | boolean | null | ApiReg262PartyEntry[],
  ) => void;
  invalidFields?: InvalidFieldsProp;
  requiredFields?: ReadonlySet<string>;
}) {
  const buyers = ensureParties(fields?.buyers, editing);
  const sellers = ensureParties(fields?.sellers, editing);

  return (
    <div className="space-y-4">
      <TypedScanFieldsView
        fields={asReg262FlatRecord(fields)}
        editing={editing}
        onChange={onChange}
        sections={REG262_SECTIONS}
        invalidFields={invalidFields}
        requiredFields={requiredFields}
      />

      <ScanDossierSection title="Buyer / Seller" icon={<UserRound className="h-3.5 w-3.5" />}>
        <div className="space-y-6">
          <Reg262PartyList
            title="Buyers"
            addLabel="Add Buyer"
            entries={buyers}
            editing={editing}
            onChange={(next) => onChange("buyers", next)}
          />
          <Reg262PartyList
            title="Sellers"
            addLabel="Add Seller"
            entries={sellers}
            editing={editing}
            onChange={(next) => onChange("sellers", next)}
          />
        </div>
      </ScanDossierSection>

      <ScanDossierSection
        title="Section 5 — Power of Attorney"
        icon={<UserRound className="h-3.5 w-3.5" />}
      >
        <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          <ScanField
            fieldKey="powerOfAttorneyAppoint"
            label="POA appoint"
            value={fields?.powerOfAttorneyAppoint}
            editing={editing}
            wide
            invalid={fieldInvalid(invalidFields, "powerOfAttorneyAppoint")}
            required={fieldRequired(requiredFields, "powerOfAttorneyAppoint")}
            onChange={(v) =>
              onChange(
                "powerOfAttorneyAppoint",
                typeof v === "string" ? v : v == null ? null : String(v),
              )
            }
          />
          <ScanField
            fieldKey="powerOfAttorneyFor"
            label="POA for"
            value={fields?.powerOfAttorneyFor}
            editing={editing}
            wide
            invalid={fieldInvalid(invalidFields, "powerOfAttorneyFor")}
            required={fieldRequired(requiredFields, "powerOfAttorneyFor")}
            onChange={(v) =>
              onChange(
                "powerOfAttorneyFor",
                typeof v === "string" ? v : v == null ? null : String(v),
              )
            }
          />
        </div>
      </ScanDossierSection>

      <ScanEvidenceSection evidence={fields?.evidence} />
    </div>
  );
}

function Reg156BoolField({
  fieldKey,
  label,
  value,
  editing,
  invalid,
  required,
  onChange,
  className,
}: {
  fieldKey: keyof ApiReg156Fields;
  label: string;
  value: boolean | null | undefined;
  editing: boolean;
  invalid?: boolean;
  required?: boolean;
  onChange: (key: keyof ApiReg156Fields, value: string | boolean | null) => void;
  className?: string;
}) {
  return (
    <ScanField
      fieldKey={fieldKey}
      label={label}
      value={value ?? false}
      editing={editing}
      kind="bool"
      compact
      invalid={invalid}
      required={required}
      className={className}
      onChange={(v) => onChange(fieldKey, v)}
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
  const f = fields ?? ({} as ApiReg156Fields);
  const record = asRecord(fields);

  return (
    <div className="space-y-4">
      <TypedScanFieldsView
        fields={record}
        editing={editing}
        onChange={onChange}
        sections={REG156_TOP_SECTIONS}
        invalidFields={invalidFields}
        requiredFields={requiredFields}
      />

      <ScanDossierSection title="Section 3 — The item requested was" icon={<FileText className="h-3.5 w-3.5" />}>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {REG156_SECTION3_BEFORE.map((field) => (
            <Reg156BoolField
              key={field.key}
              fieldKey={field.key}
              label={field.label}
              value={f[field.key] as boolean | null | undefined}
              editing={editing}
              invalid={fieldInvalid(invalidFields, field.key)}
              required={fieldRequired(requiredFields, field.key)}
              onChange={onChange}
            />
          ))}

          <div
            className={cn(
              "col-span-full flex flex-col gap-2 rounded-md border border-border/50 bg-muted/15 px-3 py-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-2",
              (fieldInvalid(invalidFields, "itemSurrendered") ||
                fieldInvalid(invalidFields, "platesSurrenderedOne") ||
                fieldInvalid(invalidFields, "platesSurrenderedTwo")) &&
                "ring-1 ring-destructive/70",
            )}
          >
            <Reg156BoolField
              fieldKey="itemSurrendered"
              label="Surrendered"
              value={f.itemSurrendered}
              editing={editing}
              invalid={fieldInvalid(invalidFields, "itemSurrendered")}
              required={fieldRequired(requiredFields, "itemSurrendered")}
              onChange={onChange}
            />
            <span className="text-[13px] font-medium leading-snug text-foreground/90">
              Number of plates surrendered to DMV
            </span>
            <Reg156BoolField
              fieldKey="platesSurrenderedOne"
              label="One"
              value={f.platesSurrenderedOne}
              editing={editing}
              invalid={fieldInvalid(invalidFields, "platesSurrenderedOne")}
              required={fieldRequired(requiredFields, "platesSurrenderedOne")}
              onChange={onChange}
            />
            <Reg156BoolField
              fieldKey="platesSurrenderedTwo"
              label="Two"
              value={f.platesSurrenderedTwo}
              editing={editing}
              invalid={fieldInvalid(invalidFields, "platesSurrenderedTwo")}
              required={fieldRequired(requiredFields, "platesSurrenderedTwo")}
              onChange={onChange}
            />
          </div>

          {REG156_SECTION3_AFTER.map((field) =>
            field.kind === "bool" ? (
              <Reg156BoolField
                key={field.key}
                fieldKey={field.key}
                label={field.label}
                value={f[field.key] as boolean | null | undefined}
                editing={editing}
                invalid={fieldInvalid(invalidFields, field.key)}
                required={fieldRequired(requiredFields, field.key)}
                onChange={onChange}
              />
            ) : (
              <ScanField
                key={field.key}
                fieldKey={field.key}
                label={field.label}
                value={f[field.key] as string | null | undefined}
                editing={editing}
                wide={field.wide}
                invalid={fieldInvalid(invalidFields, field.key)}
                required={fieldRequired(requiredFields, field.key)}
                onChange={(v) =>
                  onChange(field.key, typeof v === "string" ? v : v == null ? null : String(v))
                }
              />
            ),
          )}
        </div>
      </ScanDossierSection>

      <TypedScanFieldsView
        fields={record}
        editing={editing}
        onChange={onChange}
        sections={REG156_BOTTOM_SECTIONS}
        evidence={fields?.evidence}
        invalidFields={invalidFields}
        requiredFields={requiredFields}
      />
    </div>
  );
}

function ensureReg343CoOwners(
  entries: ApiReg343CoOwnerEntry[] | null | undefined,
  editing: boolean,
): ApiReg343CoOwnerEntry[] {
  if (entries && entries.length > 0) return entries;
  return editing ? [emptyReg343CoOwnerEntry()] : [];
}

function ensureReg343Certifiers(
  entries: ApiReg343CertifierEntry[] | null | undefined,
  editing: boolean,
): ApiReg343CertifierEntry[] {
  if (entries && entries.length > 0) return entries;
  return editing ? [emptyReg343CertifierEntry()] : [];
}

function Reg343CoOwnerList({
  entries,
  editing,
  onChange,
}: {
  entries: ApiReg343CoOwnerEntry[];
  editing: boolean;
  onChange: (next: ApiReg343CoOwnerEntry[]) => void;
}) {
  const updateEntry = (
    index: number,
    key: keyof ApiReg343CoOwnerEntry,
    value: string | null,
  ) => {
    onChange(entries.map((entry, i) => (i === index ? { ...entry, [key]: value } : entry)));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-[13px] font-semibold tracking-[0.04em] text-foreground/90">Co-Owners</h4>
        {editing ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange([...entries, emptyReg343CoOwnerEntry()])}
          >
            Add Co-Owner
          </Button>
        ) : null}
      </div>
      {!editing && entries.length === 0 ? (
        <div className="text-[12px] text-muted-foreground">—</div>
      ) : null}
      {entries.map((entry, index) => {
        const andOr = parseCoOwnerAndOr(entry.andOr);
        return (
          <div
            key={`co-owner-${index}`}
            className="space-y-3 rounded-lg border border-border/60 bg-muted/20 p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Co-Owner {index + 1}
              </div>
              {editing && entries.length > 1 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-muted-foreground"
                  onClick={() => onChange(entries.filter((_, i) => i !== index))}
                >
                  Remove
                </Button>
              ) : null}
            </div>
            <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
              <ScanField
                label="True Full Name"
                value={entry.name}
                editing={editing}
                wide
                onChange={(v) =>
                  updateEntry(index, "name", typeof v === "string" ? v : v == null ? null : String(v))
                }
              />
              <ScanField
                label="AND"
                value={andOr.and}
                editing={editing}
                kind="bool"
                onChange={(v) =>
                  updateEntry(index, "andOr", serializeCoOwnerAndOr(v === true, andOr.or))
                }
              />
              <ScanField
                label="OR"
                value={andOr.or}
                editing={editing}
                kind="bool"
                onChange={(v) =>
                  updateEntry(index, "andOr", serializeCoOwnerAndOr(andOr.and, v === true))
                }
              />
              <ScanField
                label="Driver License/ID Card Number"
                value={entry.driverLicenseOrId}
                editing={editing}
                mono
                onChange={(v) =>
                  updateEntry(
                    index,
                    "driverLicenseOrId",
                    typeof v === "string" ? v : v == null ? null : String(v),
                  )
                }
              />
              <ScanField
                label="State"
                value={entry.driverLicenseState}
                editing={editing}
                onChange={(v) =>
                  updateEntry(
                    index,
                    "driverLicenseState",
                    typeof v === "string" ? v : v == null ? null : String(v),
                  )
                }
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Reg343CertifierList({
  entries,
  editing,
  onChange,
}: {
  entries: ApiReg343CertifierEntry[];
  editing: boolean;
  onChange: (next: ApiReg343CertifierEntry[]) => void;
}) {
  const updateEntry = (
    index: number,
    key: keyof ApiReg343CertifierEntry,
    value: string | boolean | null,
  ) => {
    onChange(entries.map((entry, i) => (i === index ? { ...entry, [key]: value } : entry)));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-[13px] font-semibold tracking-[0.04em] text-foreground/90">
          Co-Owner Certifications
        </h4>
        {editing ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange([...entries, emptyReg343CertifierEntry()])}
          >
            Add Co-Owner
          </Button>
        ) : null}
      </div>
      {!editing && entries.length === 0 ? (
        <div className="text-[12px] text-muted-foreground">—</div>
      ) : null}
      {entries.map((entry, index) => (
        <div
          key={`co-owner-cert-${index}`}
          className="space-y-3 rounded-lg border border-border/60 bg-muted/20 p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Co-Owner {index + 1}
            </div>
            {editing && entries.length > 1 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-muted-foreground"
                onClick={() => onChange(entries.filter((_, i) => i !== index))}
              >
                Remove
              </Button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            <ScanField
              label="Printed Name"
              value={entry.printedName}
              editing={editing}
              wide
              onChange={(v) =>
                updateEntry(
                  index,
                  "printedName",
                  typeof v === "string" ? v : v == null ? null : String(v),
                )
              }
            />
            <ScanField
              label="Signature"
              value={entry.signaturePresent ?? false}
              editing={editing}
              kind="bool"
              onChange={(v) => updateEntry(index, "signaturePresent", v === true)}
            />
            <ScanField
              label="Date"
              value={entry.date}
              editing={editing}
              kind="date"
              onChange={(v) =>
                updateEntry(index, "date", typeof v === "string" ? v : v == null ? null : String(v))
              }
            />
            <ScanField
              label="Telephone or Email Address"
              value={entry.telephoneOrEmail}
              editing={editing}
              onChange={(v) =>
                updateEntry(
                  index,
                  "telephoneOrEmail",
                  typeof v === "string" ? v : v == null ? null : String(v),
                )
              }
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Reg343FieldsView({
  fields,
  editing,
  onChange,
  onPatch,
  invalidFields,
  requiredFields,
}: {
  fields: ApiReg343Fields | null | undefined;
  editing: boolean;
  onChange: (
    key: keyof ApiReg343Fields,
    value:
      | string
      | boolean
      | null
      | ApiReg343CoOwnerEntry[]
      | ApiReg343CertifierEntry[],
  ) => void;
  onPatch?: (patch: Partial<ApiReg343Fields>) => void;
  invalidFields?: InvalidFieldsProp;
  requiredFields?: ReadonlySet<string>;
}) {
  const f = fields ?? ({} as ApiReg343Fields);
  const flat = asReg343FlatRecord(fields);
  const coOwners = ensureReg343CoOwners(fields?.coOwners, editing);
  const coOwnerCertifiers = ensureReg343Certifiers(fields?.coOwnerCertifiers, editing);

  const applyPatch = (patch: Partial<ApiReg343Fields>) => {
    if (onPatch) {
      onPatch(patch);
      return;
    }
    for (const [key, value] of Object.entries(patch)) {
      onChange(key as keyof ApiReg343Fields, value as string | boolean | null);
    }
  };

  const setVehicleType = (key: Reg343VehicleTypeKey, checked: boolean) => {
    if (!checked) {
      onChange(key, false);
      return;
    }
    applyPatch(clearOtherVehicleTypes(f, key));
  };

  const setYesNo = (
    yesKey:
      | "forHire"
      | "heavyCommercial"
      | "bodyModifications"
      | "militaryActiveDuty"
      | "militaryLastLicensedActiveDuty",
    noKey:
      | "forHireNo"
      | "heavyCommercialNo"
      | "bodyModificationsNo"
      | "militaryActiveDutyNo"
      | "militaryLastLicensedActiveDutyNo",
    which: "yes" | "no",
    checked: boolean,
  ) => {
    if (which === "yes") {
      applyPatch({
        [yesKey]: checked,
        ...(checked ? { [noKey]: false } : {}),
      });
    } else {
      applyPatch({
        [noKey]: checked,
        ...(checked ? { [yesKey]: false } : {}),
      });
    }
  };

  const setExclusiveTrio = (
    keys: [Reg343FlatKey, Reg343FlatKey, Reg343FlatKey],
    selected: Reg343FlatKey,
    checked: boolean,
  ) => {
    if (!checked) {
      onChange(selected, false);
      return;
    }
    applyPatch({
      [keys[0]]: keys[0] === selected,
      [keys[1]]: keys[1] === selected,
      [keys[2]]: keys[2] === selected,
    } as Partial<ApiReg343Fields>);
  };

  const textChange =
    (key: Reg343FlatKey) => (v: string | boolean | null) => {
      onChange(key, typeof v === "string" ? v : v == null ? null : String(v));
    };

  const boolChange = (key: Reg343FlatKey) => (v: string | boolean | null) => {
    onChange(key, v === true);
  };

  return (
    <div className="space-y-4">
      {/* Section 1 — Vehicle Information */}
      <TypedScanFieldsView
        fields={flat}
        editing={editing}
        onChange={onChange}
        sections={REG343_VEHICLE_SECTION}
        invalidFields={invalidFields}
        requiredFields={requiredFields}
      />

      <ScanDossierSection
        title="Type of Vehicle (check one box)"
        icon={<Car className="h-3.5 w-3.5" />}
      >
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          {REG343_VEHICLE_TYPE_OPTIONS.filter((o) => o.key !== "vehicleTypeTrailerCoach").map(
            (opt) => (
              <ScanField
                key={opt.key}
                fieldKey={opt.key}
                label={opt.label}
                value={f[opt.key] ?? false}
                editing={editing}
                kind="bool"
                compact
                invalid={fieldInvalid(invalidFields, opt.key)}
                required={fieldRequired(requiredFields, opt.key)}
                onChange={(v) => setVehicleType(opt.key, v === true)}
              />
            ),
          )}
        </div>
      </ScanDossierSection>

      <ScanDossierSection title="For Trailer Coaches Only" icon={<Car className="h-3.5 w-3.5" />}>
        <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          <ScanField
            fieldKey="vehicleTypeTrailerCoach"
            label="Trailer Coach"
            value={f.vehicleTypeTrailerCoach ?? false}
            editing={editing}
            kind="bool"
            invalid={fieldInvalid(invalidFields, "vehicleTypeTrailerCoach")}
            required={fieldRequired(requiredFields, "vehicleTypeTrailerCoach")}
            onChange={(v) => setVehicleType("vehicleTypeTrailerCoach", v === true)}
          />
          <ScanField
            fieldKey="trailerCoachLengthInches"
            label="Length (in.)"
            value={f.trailerCoachLengthInches}
            editing={editing}
            invalid={fieldInvalid(invalidFields, "trailerCoachLengthInches")}
            required={fieldRequired(requiredFields, "trailerCoachLengthInches")}
            onChange={textChange("trailerCoachLengthInches")}
          />
          <ScanField
            fieldKey="trailerCoachWidthInches"
            label="Width (in.)"
            value={f.trailerCoachWidthInches}
            editing={editing}
            invalid={fieldInvalid(invalidFields, "trailerCoachWidthInches")}
            required={fieldRequired(requiredFields, "trailerCoachWidthInches")}
            onChange={textChange("trailerCoachWidthInches")}
          />
        </div>
      </ScanDossierSection>

      <ScanDossierSection title="Vehicle use questions" icon={<FileText className="h-3.5 w-3.5" />}>
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-[13px] font-medium leading-snug text-foreground/90">
              Transportation for hire/compensation/profit?
            </p>
            <div className="flex flex-wrap gap-4">
              <ScanField
                fieldKey="forHire"
                label="Yes"
                value={f.forHire ?? false}
                editing={editing}
                kind="bool"
                compact
                invalid={fieldInvalid(invalidFields, "forHire")}
                onChange={(v) => setYesNo("forHire", "forHireNo", "yes", v === true)}
              />
              <ScanField
                fieldKey="forHireNo"
                label="No"
                value={f.forHireNo ?? false}
                editing={editing}
                kind="bool"
                compact
                invalid={fieldInvalid(invalidFields, "forHireNo")}
                onChange={(v) => setYesNo("forHire", "forHireNo", "no", v === true)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-[13px] font-medium leading-snug text-foreground/90">
              Commercial vehicle 10,001 lbs. or more?
            </p>
            <div className="flex flex-wrap gap-4">
              <ScanField
                fieldKey="heavyCommercial"
                label="Yes"
                value={f.heavyCommercial ?? false}
                editing={editing}
                kind="bool"
                compact
                invalid={fieldInvalid(invalidFields, "heavyCommercial")}
                onChange={(v) =>
                  setYesNo("heavyCommercial", "heavyCommercialNo", "yes", v === true)
                }
              />
              <ScanField
                fieldKey="heavyCommercialNo"
                label="No"
                value={f.heavyCommercialNo ?? false}
                editing={editing}
                kind="bool"
                compact
                invalid={fieldInvalid(invalidFields, "heavyCommercialNo")}
                onChange={(v) =>
                  setYesNo("heavyCommercial", "heavyCommercialNo", "no", v === true)
                }
              />
            </div>
          </div>
        </div>
      </ScanDossierSection>

      <ScanDossierSection title="Commercial vehicle details" icon={<Car className="h-3.5 w-3.5" />}>
        <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          <ScanField
            fieldKey="numberOfAxles"
            label="Number of Axles"
            value={f.numberOfAxles}
            editing={editing}
            kind="number"
            numberMode="int"
            invalid={fieldInvalid(invalidFields, "numberOfAxles")}
            required={fieldRequired(requiredFields, "numberOfAxles")}
            onChange={textChange("numberOfAxles")}
          />
          <ScanField
            fieldKey="unladenWeight"
            label="Unladen Weight"
            value={f.unladenWeight}
            editing={editing}
            kind="number"
            invalid={fieldInvalid(invalidFields, "unladenWeight")}
            required={fieldRequired(requiredFields, "unladenWeight")}
            onChange={textChange("unladenWeight")}
          />
          <ScanField
            fieldKey="weightActual"
            label="Actual"
            value={f.weightActual ?? false}
            editing={editing}
            kind="bool"
            invalid={fieldInvalid(invalidFields, "weightActual")}
            required={fieldRequired(requiredFields, "weightActual")}
            onChange={(v) => onChange("weightActual", v)}
          />
          <ScanField
            fieldKey="weightEstimated"
            label="Estimated"
            value={f.weightEstimated ?? false}
            editing={editing}
            kind="bool"
            invalid={fieldInvalid(invalidFields, "weightEstimated")}
            required={fieldRequired(requiredFields, "weightEstimated")}
            onChange={(v) => onChange("weightEstimated", v)}
          />
        </div>
      </ScanDossierSection>

      {/* Section 2 — Owner Information */}
      <TypedScanFieldsView
        fields={flat}
        editing={editing}
        onChange={onChange}
        sections={REG343_OWNER_SECTION}
        invalidFields={invalidFields}
        requiredFields={requiredFields}
      />

      <ScanDossierSection title="Co-Owner" icon={<UserRound className="h-3.5 w-3.5" />}>
        <Reg343CoOwnerList
          entries={coOwners}
          editing={editing}
          onChange={(next) => onChange("coOwners", next)}
        />
      </ScanDossierSection>

      <TypedScanFieldsView
        fields={flat}
        editing={editing}
        onChange={onChange}
        sections={REG343_OWNER_ADDRESS_SECTION}
        invalidFields={invalidFields}
        requiredFields={requiredFields}
      />

      {/* Section 3 — Legal Owner */}
      <TypedScanFieldsView
        fields={flat}
        editing={editing}
        onChange={onChange}
        sections={REG343_LEGAL_OWNER_SECTION}
        invalidFields={invalidFields}
        requiredFields={requiredFields}
      />

      {/* Section 4 — Odometer Information */}
      <ScanDossierSection title="Section 4 — Odometer Information" icon={<FileText className="h-3.5 w-3.5" />}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            <ScanField
              fieldKey="vin"
              label="VIN"
              value={f.vin}
              editing={editing}
              mono
              invalid={fieldInvalid(invalidFields, "vin")}
              required={fieldRequired(requiredFields, "vin")}
              onChange={textChange("vin")}
            />
            <ScanField
              fieldKey="make"
              label="Make"
              value={f.make}
              editing={editing}
              invalid={fieldInvalid(invalidFields, "make")}
              required={fieldRequired(requiredFields, "make")}
              onChange={textChange("make")}
            />
            <ScanField
              fieldKey="modelOrSeries"
              label="Model"
              value={f.modelOrSeries}
              editing={editing}
              invalid={fieldInvalid(invalidFields, "modelOrSeries")}
              required={fieldRequired(requiredFields, "modelOrSeries")}
              onChange={textChange("modelOrSeries")}
            />
            <ScanField
              fieldKey="odometerReading"
              label="Odometer Reading"
              value={f.odometerReading}
              editing={editing}
              kind="number"
              invalid={fieldInvalid(invalidFields, "odometerReading")}
              required={fieldRequired(requiredFields, "odometerReading")}
              onChange={textChange("odometerReading")}
            />
            <ScanField
              fieldKey="odometerUponPurchaseInCalifornia"
              label="Upon date of purchase in California"
              value={f.odometerUponPurchaseInCalifornia ?? false}
              editing={editing}
              kind="bool"
              invalid={fieldInvalid(invalidFields, "odometerUponPurchaseInCalifornia")}
              onChange={boolChange("odometerUponPurchaseInCalifornia")}
            />
            <ScanField
              fieldKey="odometerAsOfThisDate"
              label="As of this date if no change in ownership"
              value={f.odometerAsOfThisDate ?? false}
              editing={editing}
              kind="bool"
              invalid={fieldInvalid(invalidFields, "odometerAsOfThisDate")}
              onChange={boolChange("odometerAsOfThisDate")}
            />
            <ScanField
              fieldKey="odometerMiles"
              label="Miles"
              value={f.odometerMiles ?? false}
              editing={editing}
              kind="bool"
              invalid={fieldInvalid(invalidFields, "odometerMiles")}
              onChange={boolChange("odometerMiles")}
            />
            <ScanField
              fieldKey="odometerKilometers"
              label="Kilometers"
              value={f.odometerKilometers ?? false}
              editing={editing}
              kind="bool"
              invalid={fieldInvalid(invalidFields, "odometerKilometers")}
              onChange={boolChange("odometerKilometers")}
            />
          </div>
          <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3">
            <ScanField
              fieldKey="odometerNotActualMileage"
              label="Odometer reading is NOT the actual mileage"
              value={f.odometerNotActualMileage ?? false}
              editing={editing}
              kind="bool"
              invalid={fieldInvalid(invalidFields, "odometerNotActualMileage")}
              onChange={boolChange("odometerNotActualMileage")}
            />
            <ScanField
              fieldKey="odometerExceedsMechanicalLimits"
              label="Mileage EXCEEDS the odometer mechanical limits"
              value={f.odometerExceedsMechanicalLimits ?? false}
              editing={editing}
              kind="bool"
              invalid={fieldInvalid(invalidFields, "odometerExceedsMechanicalLimits")}
              onChange={boolChange("odometerExceedsMechanicalLimits")}
            />
            <ScanField
              fieldKey="odometerDiscrepancyExplain"
              label="Explain odometer discrepancy"
              value={f.odometerDiscrepancyExplain}
              editing={editing}
              wide
              invalid={fieldInvalid(invalidFields, "odometerDiscrepancyExplain")}
              required={fieldRequired(requiredFields, "odometerDiscrepancyExplain")}
              onChange={textChange("odometerDiscrepancyExplain")}
            />
          </div>
        </div>
      </ScanDossierSection>

      {/* Section 5 — Date Information */}
      <TypedScanFieldsView
        fields={flat}
        editing={editing}
        onChange={onChange}
        sections={REG343_DATE_SECTION}
        invalidFields={invalidFields}
        requiredFields={requiredFields}
      />

      <ScanDossierSection title="Purchase status" icon={<FileText className="h-3.5 w-3.5" />}>
        <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-4">
          <ScanField
            fieldKey="purchasedNew"
            label="New"
            value={f.purchasedNew ?? false}
            editing={editing}
            kind="bool"
            compact
            invalid={fieldInvalid(invalidFields, "purchasedNew")}
            onChange={boolChange("purchasedNew")}
          />
          <ScanField
            fieldKey="purchasedUsed"
            label="Used"
            value={f.purchasedUsed ?? false}
            editing={editing}
            kind="bool"
            compact
            invalid={fieldInvalid(invalidFields, "purchasedUsed")}
            onChange={boolChange("purchasedUsed")}
          />
          <ScanField
            fieldKey="purchasedInsideCa"
            label="Inside CA"
            value={f.purchasedInsideCa ?? false}
            editing={editing}
            kind="bool"
            compact
            invalid={fieldInvalid(invalidFields, "purchasedInsideCa")}
            onChange={boolChange("purchasedInsideCa")}
          />
          <ScanField
            fieldKey="purchasedOutsideCa"
            label="Outside CA"
            value={f.purchasedOutsideCa ?? false}
            editing={editing}
            kind="bool"
            compact
            invalid={fieldInvalid(invalidFields, "purchasedOutsideCa")}
            onChange={boolChange("purchasedOutsideCa")}
          />
        </div>
      </ScanDossierSection>

      {/* Section 6 — Cost Information */}
      <ScanDossierSection title="Section 6 — Cost Information" icon={<FileText className="h-3.5 w-3.5" />}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            <ScanField
              fieldKey="costPurchase"
              label="Purchase"
              value={f.costPurchase ?? false}
              editing={editing}
              kind="bool"
              invalid={fieldInvalid(invalidFields, "costPurchase")}
              onChange={boolChange("costPurchase")}
            />
            <ScanField
              fieldKey="purchasePrice"
              label="Purchase amount"
              value={f.purchasePrice}
              editing={editing}
              kind="number"
              invalid={fieldInvalid(invalidFields, "purchasePrice")}
              required={fieldRequired(requiredFields, "purchasePrice")}
              onChange={textChange("purchasePrice")}
            />
            <ScanField
              fieldKey="costGift"
              label="Gift"
              value={f.costGift ?? false}
              editing={editing}
              kind="bool"
              invalid={fieldInvalid(invalidFields, "costGift")}
              onChange={boolChange("costGift")}
            />
            <ScanField
              fieldKey="giftValue"
              label="Current market value"
              value={f.giftValue}
              editing={editing}
              kind="number"
              invalid={fieldInvalid(invalidFields, "giftValue")}
              required={fieldRequired(requiredFields, "giftValue")}
              onChange={textChange("giftValue")}
            />
            <ScanField
              fieldKey="costStatementOfFacts"
              label="Statement of Facts"
              value={f.costStatementOfFacts ?? false}
              editing={editing}
              kind="bool"
              invalid={fieldInvalid(invalidFields, "costStatementOfFacts")}
              onChange={boolChange("costStatementOfFacts")}
            />
            <ScanField
              fieldKey="costTrade"
              label="Trade"
              value={f.costTrade ?? false}
              editing={editing}
              kind="bool"
              invalid={fieldInvalid(invalidFields, "costTrade")}
              onChange={boolChange("costTrade")}
            />
            <ScanField
              fieldKey="tradeValue"
              label="Trade value"
              value={f.tradeValue}
              editing={editing}
              kind="number"
              invalid={fieldInvalid(invalidFields, "tradeValue")}
              required={fieldRequired(requiredFields, "tradeValue")}
              onChange={textChange("tradeValue")}
            />
          </div>
          <div className="space-y-2">
            <p className="text-[13px] font-medium leading-snug text-foreground/90">
              Vehicle was purchased or acquired from
            </p>
            <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
              <ScanField
                fieldKey="purchasedFromDealer"
                label="Dealer"
                value={f.purchasedFromDealer ?? false}
                editing={editing}
                kind="bool"
                invalid={fieldInvalid(invalidFields, "purchasedFromDealer")}
                onChange={boolChange("purchasedFromDealer")}
              />
              <ScanField
                fieldKey="purchasedFromPrivateParty"
                label="Private Party"
                value={f.purchasedFromPrivateParty ?? false}
                editing={editing}
                kind="bool"
                invalid={fieldInvalid(invalidFields, "purchasedFromPrivateParty")}
                onChange={boolChange("purchasedFromPrivateParty")}
              />
              <ScanField
                fieldKey="purchasedFromDismantler"
                label="Dismantler"
                value={f.purchasedFromDismantler ?? false}
                editing={editing}
                kind="bool"
                invalid={fieldInvalid(invalidFields, "purchasedFromDismantler")}
                onChange={boolChange("purchasedFromDismantler")}
              />
              <ScanField
                fieldKey="purchasedFromImmediateFamily"
                label="Immediate Family Member"
                value={f.purchasedFromImmediateFamily ?? false}
                editing={editing}
                kind="bool"
                invalid={fieldInvalid(invalidFields, "purchasedFromImmediateFamily")}
                onChange={boolChange("purchasedFromImmediateFamily")}
              />
              <ScanField
                fieldKey="giftRelationship"
                label="Relationship"
                value={f.giftRelationship}
                editing={editing}
                invalid={fieldInvalid(invalidFields, "giftRelationship")}
                required={fieldRequired(requiredFields, "giftRelationship")}
                onChange={textChange("giftRelationship")}
              />
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-[13px] font-medium leading-snug text-foreground/90">
              Body type modifications/additions/alterations?
            </p>
            <div className="flex flex-wrap gap-4">
              <ScanField
                fieldKey="bodyModifications"
                label="Yes"
                value={f.bodyModifications ?? false}
                editing={editing}
                kind="bool"
                compact
                invalid={fieldInvalid(invalidFields, "bodyModifications")}
                onChange={(v) =>
                  setYesNo("bodyModifications", "bodyModificationsNo", "yes", v === true)
                }
              />
              <ScanField
                fieldKey="bodyModificationsNo"
                label="No"
                value={f.bodyModificationsNo ?? false}
                editing={editing}
                kind="bool"
                compact
                invalid={fieldInvalid(invalidFields, "bodyModificationsNo")}
                onChange={(v) =>
                  setYesNo("bodyModifications", "bodyModificationsNo", "no", v === true)
                }
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3">
            <ScanField
              fieldKey="revivedJunkOrSalvageCost"
              label="For revived junk or revived salvage — total cost including labor"
              value={f.revivedJunkOrSalvageCost}
              editing={editing}
              kind="number"
              wide
              invalid={fieldInvalid(invalidFields, "revivedJunkOrSalvageCost")}
              required={fieldRequired(requiredFields, "revivedJunkOrSalvageCost")}
              onChange={textChange("revivedJunkOrSalvageCost")}
            />
          </div>
        </div>
      </ScanDossierSection>

      {/* Section 7 — Out-of-State Vehicles */}
      <ScanDossierSection
        title="Section 7 — For Out-of-State Vehicles"
        icon={<FileText className="h-3.5 w-3.5" />}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-[13px] font-medium leading-snug text-foreground/90">
              Was Sales Tax paid to another state?
            </p>
            <div className="flex flex-wrap gap-4">
              <ScanField
                fieldKey="outOfStateSalesTaxNa"
                label="N/A"
                value={f.outOfStateSalesTaxNa ?? false}
                editing={editing}
                kind="bool"
                compact
                invalid={fieldInvalid(invalidFields, "outOfStateSalesTaxNa")}
                onChange={(v) =>
                  setExclusiveTrio(
                    ["outOfStateSalesTaxNa", "outOfStateSalesTaxYes", "outOfStateSalesTaxNo"],
                    "outOfStateSalesTaxNa",
                    v === true,
                  )
                }
              />
              <ScanField
                fieldKey="outOfStateSalesTaxYes"
                label="Yes"
                value={f.outOfStateSalesTaxYes ?? false}
                editing={editing}
                kind="bool"
                compact
                invalid={fieldInvalid(invalidFields, "outOfStateSalesTaxYes")}
                onChange={(v) =>
                  setExclusiveTrio(
                    ["outOfStateSalesTaxNa", "outOfStateSalesTaxYes", "outOfStateSalesTaxNo"],
                    "outOfStateSalesTaxYes",
                    v === true,
                  )
                }
              />
              <ScanField
                fieldKey="outOfStateSalesTaxNo"
                label="No"
                value={f.outOfStateSalesTaxNo ?? false}
                editing={editing}
                kind="bool"
                compact
                invalid={fieldInvalid(invalidFields, "outOfStateSalesTaxNo")}
                onChange={(v) =>
                  setExclusiveTrio(
                    ["outOfStateSalesTaxNa", "outOfStateSalesTaxYes", "outOfStateSalesTaxNo"],
                    "outOfStateSalesTaxNo",
                    v === true,
                  )
                }
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            <ScanField
              fieldKey="outOfStateSalesTaxAmount"
              label="If Yes, amount of tax paid"
              value={f.outOfStateSalesTaxAmount}
              editing={editing}
              kind="number"
              invalid={fieldInvalid(invalidFields, "outOfStateSalesTaxAmount")}
              required={fieldRequired(requiredFields, "outOfStateSalesTaxAmount")}
              onChange={textChange("outOfStateSalesTaxAmount")}
            />
            <ScanField
              fieldKey="outOfStateCommercialVehicle"
              label="Commercial Vehicle"
              value={f.outOfStateCommercialVehicle ?? false}
              editing={editing}
              kind="bool"
              invalid={fieldInvalid(invalidFields, "outOfStateCommercialVehicle")}
              onChange={boolChange("outOfStateCommercialVehicle")}
            />
            <ScanField
              fieldKey="outOfStateNonCommercialAutomobile"
              label="Non-commercial Automobile"
              value={f.outOfStateNonCommercialAutomobile ?? false}
              editing={editing}
              kind="bool"
              invalid={fieldInvalid(invalidFields, "outOfStateNonCommercialAutomobile")}
              onChange={boolChange("outOfStateNonCommercialAutomobile")}
            />
          </div>
          <div className="space-y-2">
            <p className="text-[13px] font-medium leading-snug text-foreground/90">
              Disposition of out-of-state plates
            </p>
            <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3">
              <ScanField
                fieldKey="platesExpiredWillBeWere"
                label="Expired / will be / were"
                value={f.platesExpiredWillBeWere ?? false}
                editing={editing}
                kind="bool"
                compact
                invalid={fieldInvalid(invalidFields, "platesExpiredWillBeWere")}
                onChange={boolChange("platesExpiredWillBeWere")}
              />
              <ScanField
                fieldKey="platesSurrenderedToCaDmv"
                label="Surrendered to CA DMV"
                value={f.platesSurrenderedToCaDmv ?? false}
                editing={editing}
                kind="bool"
                compact
                invalid={fieldInvalid(invalidFields, "platesSurrenderedToCaDmv")}
                onChange={boolChange("platesSurrenderedToCaDmv")}
              />
              <ScanField
                fieldKey="platesDestroyed"
                label="Destroyed"
                value={f.platesDestroyed ?? false}
                editing={editing}
                kind="bool"
                compact
                invalid={fieldInvalid(invalidFields, "platesDestroyed")}
                onChange={boolChange("platesDestroyed")}
              />
              <ScanField
                fieldKey="platesRetained"
                label="Retained"
                value={f.platesRetained ?? false}
                editing={editing}
                kind="bool"
                compact
                invalid={fieldInvalid(invalidFields, "platesRetained")}
                onChange={boolChange("platesRetained")}
              />
              <ScanField
                fieldKey="platesReturnedToIssuingState"
                label="Returned to motor vehicle department of state of issuance"
                value={f.platesReturnedToIssuingState ?? false}
                editing={editing}
                kind="bool"
                compact
                invalid={fieldInvalid(invalidFields, "platesReturnedToIssuingState")}
                onChange={boolChange("platesReturnedToIssuingState")}
              />
            </div>
          </div>
        </div>
      </ScanDossierSection>

      {/* Section 8 — Military Service Information */}
      <ScanDossierSection
        title="Section 8 — Military Service Information"
        icon={<UserRound className="h-3.5 w-3.5" />}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-[13px] font-medium leading-snug text-foreground/90">
              Are you or your spouse on active duty as a member of the U.S. Uniformed Services?
            </p>
            <div className="flex flex-wrap gap-4">
              <ScanField
                fieldKey="militaryActiveDuty"
                label="Yes"
                value={f.militaryActiveDuty ?? false}
                editing={editing}
                kind="bool"
                compact
                invalid={fieldInvalid(invalidFields, "militaryActiveDuty")}
                onChange={(v) =>
                  setYesNo("militaryActiveDuty", "militaryActiveDutyNo", "yes", v === true)
                }
              />
              <ScanField
                fieldKey="militaryActiveDutyNo"
                label="No"
                value={f.militaryActiveDutyNo ?? false}
                editing={editing}
                kind="bool"
                compact
                invalid={fieldInvalid(invalidFields, "militaryActiveDutyNo")}
                onChange={(v) =>
                  setYesNo("militaryActiveDuty", "militaryActiveDutyNo", "no", v === true)
                }
              />
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-[13px] font-medium leading-snug text-foreground/90">
              When vehicle was last licensed, were you or your spouse on active duty?
            </p>
            <div className="flex flex-wrap gap-4">
              <ScanField
                fieldKey="militaryLastLicensedActiveDuty"
                label="Yes"
                value={f.militaryLastLicensedActiveDuty ?? false}
                editing={editing}
                kind="bool"
                compact
                invalid={fieldInvalid(invalidFields, "militaryLastLicensedActiveDuty")}
                onChange={(v) =>
                  setYesNo(
                    "militaryLastLicensedActiveDuty",
                    "militaryLastLicensedActiveDutyNo",
                    "yes",
                    v === true,
                  )
                }
              />
              <ScanField
                fieldKey="militaryLastLicensedActiveDutyNo"
                label="No"
                value={f.militaryLastLicensedActiveDutyNo ?? false}
                editing={editing}
                kind="bool"
                compact
                invalid={fieldInvalid(invalidFields, "militaryLastLicensedActiveDutyNo")}
                onChange={(v) =>
                  setYesNo(
                    "militaryLastLicensedActiveDuty",
                    "militaryLastLicensedActiveDutyNo",
                    "no",
                    v === true,
                  )
                }
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3">
            <ScanField
              fieldKey="militaryStationedStateOrCountry"
              label="State or country where you or your spouse were stationed"
              value={f.militaryStationedStateOrCountry}
              editing={editing}
              wide
              invalid={fieldInvalid(invalidFields, "militaryStationedStateOrCountry")}
              required={fieldRequired(requiredFields, "militaryStationedStateOrCountry")}
              onChange={textChange("militaryStationedStateOrCountry")}
            />
          </div>
        </div>
      </ScanDossierSection>

      {/* Section 9 — Certifications */}
      <ScanDossierSection title="Section 9 — Certifications" icon={<UserRound className="h-3.5 w-3.5" />}>
        <div className="space-y-4">
          <div className="space-y-3 rounded-lg border border-border/60 bg-muted/20 p-3">
            <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Owner
            </div>
            <div className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              <ScanField
                fieldKey="ownerCertifierPrintedName"
                label="Printed Name"
                value={f.ownerCertifierPrintedName}
                editing={editing}
                wide
                invalid={fieldInvalid(invalidFields, "ownerCertifierPrintedName")}
                required={fieldRequired(requiredFields, "ownerCertifierPrintedName")}
                onChange={textChange("ownerCertifierPrintedName")}
              />
              <ScanField
                fieldKey="ownerCertifierSignaturePresent"
                label="Signature"
                value={f.ownerCertifierSignaturePresent ?? false}
                editing={editing}
                kind="bool"
                invalid={fieldInvalid(invalidFields, "ownerCertifierSignaturePresent")}
                required={fieldRequired(requiredFields, "ownerCertifierSignaturePresent")}
                onChange={boolChange("ownerCertifierSignaturePresent")}
              />
              <ScanField
                fieldKey="ownerCertifierDate"
                label="Date"
                value={f.ownerCertifierDate}
                editing={editing}
                kind="date"
                invalid={fieldInvalid(invalidFields, "ownerCertifierDate")}
                required={fieldRequired(requiredFields, "ownerCertifierDate")}
                onChange={textChange("ownerCertifierDate")}
              />
              <ScanField
                fieldKey="ownerCertifierTelephoneOrEmail"
                label="Telephone or Email Address"
                value={f.ownerCertifierTelephoneOrEmail}
                editing={editing}
                invalid={fieldInvalid(invalidFields, "ownerCertifierTelephoneOrEmail")}
                required={fieldRequired(requiredFields, "ownerCertifierTelephoneOrEmail")}
                onChange={textChange("ownerCertifierTelephoneOrEmail")}
              />
            </div>
          </div>
          <Reg343CertifierList
            entries={coOwnerCertifiers}
            editing={editing}
            onChange={(next) => onChange("coOwnerCertifiers", next)}
          />
        </div>
      </ScanDossierSection>

      <ScanEvidenceSection evidence={fields?.evidence} />
    </div>
  );
}
