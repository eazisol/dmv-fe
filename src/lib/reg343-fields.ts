import type {
  ApiReg343CertifierEntry,
  ApiReg343CoOwnerEntry,
  ApiReg343Fields,
} from "@/lib/api/services/document-scans";

export type Reg343VehicleTypeKey =
  | "vehicleTypeAuto"
  | "vehicleTypeCommercial"
  | "vehicleTypeMotorcycle"
  | "vehicleTypeOffHighway"
  | "vehicleTypeTrailerCoach";

export const REG343_VEHICLE_TYPE_OPTIONS: {
  key: Reg343VehicleTypeKey;
  label: string;
  legacyValue: string;
}[] = [
  { key: "vehicleTypeAuto", label: "Auto", legacyValue: "Auto" },
  {
    key: "vehicleTypeCommercial",
    label: "Commercial (includes truck or pickup)",
    legacyValue: "Commercial",
  },
  { key: "vehicleTypeMotorcycle", label: "Motorcycle", legacyValue: "Motorcycle" },
  { key: "vehicleTypeOffHighway", label: "Off Highway", legacyValue: "Off Highway" },
  {
    key: "vehicleTypeTrailerCoach",
    label: "Trailer Coach",
    legacyValue: "Trailer Coach",
  },
];

export function emptyReg343CoOwnerEntry(): ApiReg343CoOwnerEntry {
  return {
    name: null,
    driverLicenseOrId: null,
    driverLicenseState: null,
    andOr: null,
  };
}

export function emptyReg343CertifierEntry(): ApiReg343CertifierEntry {
  return {
    printedName: null,
    signaturePresent: null,
    date: null,
    telephoneOrEmail: null,
  };
}

export function parseCoOwnerAndOr(value: string | null | undefined): {
  and: boolean;
  or: boolean;
} {
  const raw = value?.trim() ?? "";
  if (!raw) return { and: false, or: false };
  const upper = raw.toUpperCase();
  return {
    and: /\bAND\b/.test(upper),
    or: /\bOR\b/.test(upper),
  };
}

export function serializeCoOwnerAndOr(and: boolean, or: boolean): string | null {
  if (and && or) return "AND / OR";
  if (and) return "AND";
  if (or) return "OR";
  return null;
}

function hasCoOwnerContent(entry: ApiReg343CoOwnerEntry | null | undefined): boolean {
  if (!entry) return false;
  return Boolean(
    entry.name?.trim() ||
      entry.driverLicenseOrId?.trim() ||
      entry.driverLicenseState?.trim() ||
      entry.andOr?.trim(),
  );
}

function hasCertifierContent(entry: ApiReg343CertifierEntry | null | undefined): boolean {
  if (!entry) return false;
  return Boolean(
    entry.printedName?.trim() ||
      entry.signaturePresent === true ||
      entry.date?.trim() ||
      entry.telephoneOrEmail?.trim(),
  );
}

function matchVehicleTypeKey(raw: string): Reg343VehicleTypeKey | null {
  const normalized = raw.trim().toLowerCase();
  if (!normalized) return null;
  if (normalized.includes("trailer") && normalized.includes("coach")) {
    return "vehicleTypeTrailerCoach";
  }
  if (normalized.includes("commercial") || normalized.includes("truck") || normalized.includes("pickup")) {
    return "vehicleTypeCommercial";
  }
  if (normalized.includes("motorcycle") || normalized === "mc") {
    return "vehicleTypeMotorcycle";
  }
  if (normalized.includes("off") && normalized.includes("highway")) {
    return "vehicleTypeOffHighway";
  }
  if (normalized === "auto" || normalized.includes("automobile") || normalized === "passenger") {
    return "vehicleTypeAuto";
  }
  for (const opt of REG343_VEHICLE_TYPE_OPTIONS) {
    if (opt.legacyValue.toLowerCase() === normalized) return opt.key;
  }
  return null;
}

function anyVehicleTypeSelected(fields: ApiReg343Fields): boolean {
  return REG343_VEHICLE_TYPE_OPTIONS.some((opt) => fields[opt.key] === true);
}

function includesAny(raw: string, needles: string[]): boolean {
  return needles.some((n) => raw.includes(n));
}

/** Hydrate draft from GET nested reg343Fields for edit/view. */
export function hydrateReg343Fields(
  fields: ApiReg343Fields | null | undefined,
): ApiReg343Fields {
  const next: ApiReg343Fields = structuredClone(fields ?? ({} as ApiReg343Fields));

  if (!anyVehicleTypeSelected(next) && next.vehicleType?.trim()) {
    const key = matchVehicleTypeKey(next.vehicleType);
    if (key) next[key] = true;
  }

  if (next.weightActual == null && next.weightEstimated == null && next.weightActualOrEstimated?.trim()) {
    const raw = next.weightActualOrEstimated.trim().toLowerCase();
    if (raw.includes("actual")) next.weightActual = true;
    if (raw.includes("estimat")) next.weightEstimated = true;
  }

  if (next.forHireNo == null && next.forHire === false) {
    next.forHireNo = true;
  }
  if (next.heavyCommercialNo == null && next.heavyCommercial === false) {
    next.heavyCommercialNo = true;
  }
  if (next.bodyModificationsNo == null && next.bodyModifications === false) {
    next.bodyModificationsNo = true;
  }

  if (
    next.odometerUponPurchaseInCalifornia == null &&
    next.odometerAsOfThisDate == null &&
    next.odometerContext?.trim()
  ) {
    const raw = next.odometerContext.trim().toLowerCase();
    if (includesAny(raw, ["purchase", "purchased"])) {
      next.odometerUponPurchaseInCalifornia = true;
    }
    if (includesAny(raw, ["as of", "no change", "ownership"])) {
      next.odometerAsOfThisDate = true;
    }
  }

  if (next.odometerMiles == null && next.odometerKilometers == null && next.odometerUnit?.trim()) {
    const raw = next.odometerUnit.trim().toLowerCase();
    if (includesAny(raw, ["mile", "mi"])) next.odometerMiles = true;
    if (includesAny(raw, ["kilometer", "km"])) next.odometerKilometers = true;
  }

  if (next.purchasedNew == null && next.purchasedUsed == null && next.purchasedNewOrUsed?.trim()) {
    const raw = next.purchasedNewOrUsed.trim().toLowerCase();
    if (raw.includes("new")) next.purchasedNew = true;
    if (raw.includes("used")) next.purchasedUsed = true;
  }

  if (
    next.purchasedInsideCa == null &&
    next.purchasedOutsideCa == null &&
    next.purchasedInsideOrOutsideCa?.trim()
  ) {
    const raw = next.purchasedInsideOrOutsideCa.trim().toLowerCase();
    if (includesAny(raw, ["inside", "in ca", "in california"])) next.purchasedInsideCa = true;
    if (includesAny(raw, ["outside", "out of", "out-of"])) next.purchasedOutsideCa = true;
  }

  const anyPurchasedFromBool =
    next.purchasedFromDealer === true ||
    next.purchasedFromPrivateParty === true ||
    next.purchasedFromDismantler === true ||
    next.purchasedFromImmediateFamily === true;
  if (!anyPurchasedFromBool && next.purchasedFrom?.trim()) {
    const raw = next.purchasedFrom.trim().toLowerCase();
    if (raw.includes("dealer")) next.purchasedFromDealer = true;
    if (includesAny(raw, ["private"])) next.purchasedFromPrivateParty = true;
    if (raw.includes("dismantler")) next.purchasedFromDismantler = true;
    if (includesAny(raw, ["family", "immediate"])) next.purchasedFromImmediateFamily = true;
  }

  if (next.costPurchase == null && next.purchasePrice?.trim()) next.costPurchase = true;
  if (next.costGift == null && next.giftValue?.trim()) next.costGift = true;
  if (next.costTrade == null && next.tradeValue?.trim()) next.costTrade = true;

  if (next.militaryActiveDutyNo == null && next.militaryActiveDuty === false) {
    next.militaryActiveDutyNo = true;
  }
  if (
    next.militaryLastLicensedActiveDutyNo == null &&
    next.militaryLastLicensedActiveDuty === false
  ) {
    next.militaryLastLicensedActiveDutyNo = true;
  }

  const existing = (next.coOwners ?? []).filter(hasCoOwnerContent);
  if (existing.length > 0) {
    next.coOwners = existing;
  } else if (
    next.coOwnerName?.trim() ||
    next.coOwnerDriverLicenseOrId?.trim() ||
    next.coOwnerAndOr?.trim()
  ) {
    next.coOwners = [
      {
        name: next.coOwnerName ?? null,
        driverLicenseOrId: next.coOwnerDriverLicenseOrId ?? null,
        driverLicenseState: null,
        andOr: next.coOwnerAndOr ?? null,
      },
    ];
  } else {
    next.coOwners = next.coOwners?.length ? next.coOwners : null;
  }

  const certifiers = (next.coOwnerCertifiers ?? []).filter(hasCertifierContent);
  next.coOwnerCertifiers = certifiers.length > 0 ? certifiers : next.coOwnerCertifiers?.length
    ? next.coOwnerCertifiers
    : null;

  return next;
}

function selectedVehicleTypeLegacy(fields: ApiReg343Fields): string | null {
  for (const opt of REG343_VEHICLE_TYPE_OPTIONS) {
    if (fields[opt.key] === true) return opt.legacyValue;
  }
  return fields.vehicleType?.trim() ? fields.vehicleType : null;
}

function selectedWeightLegacy(fields: ApiReg343Fields): string | null {
  if (fields.weightActual === true && fields.weightEstimated === true) return "Actual / Estimated";
  if (fields.weightActual === true) return "Actual";
  if (fields.weightEstimated === true) return "Estimated";
  return fields.weightActualOrEstimated?.trim() ? fields.weightActualOrEstimated : null;
}

function selectedOdometerContextLegacy(fields: ApiReg343Fields): string | null {
  const parts: string[] = [];
  if (fields.odometerUponPurchaseInCalifornia === true) {
    parts.push("Upon date of purchase in California");
  }
  if (fields.odometerAsOfThisDate === true) {
    parts.push("As of this date if no change in ownership");
  }
  if (parts.length > 0) return parts.join(" / ");
  return fields.odometerContext?.trim() ? fields.odometerContext : null;
}

function selectedOdometerUnitLegacy(fields: ApiReg343Fields): string | null {
  if (fields.odometerMiles === true && fields.odometerKilometers === true) return "Miles / Kilometers";
  if (fields.odometerMiles === true) return "Miles";
  if (fields.odometerKilometers === true) return "Kilometers";
  return fields.odometerUnit?.trim() ? fields.odometerUnit : null;
}

function selectedNewOrUsedLegacy(fields: ApiReg343Fields): string | null {
  if (fields.purchasedNew === true && fields.purchasedUsed === true) return "New / Used";
  if (fields.purchasedNew === true) return "New";
  if (fields.purchasedUsed === true) return "Used";
  return fields.purchasedNewOrUsed?.trim() ? fields.purchasedNewOrUsed : null;
}

function selectedInsideOutsideLegacy(fields: ApiReg343Fields): string | null {
  if (fields.purchasedInsideCa === true && fields.purchasedOutsideCa === true) {
    return "Inside CA / Outside CA";
  }
  if (fields.purchasedInsideCa === true) return "Inside CA";
  if (fields.purchasedOutsideCa === true) return "Outside CA";
  return fields.purchasedInsideOrOutsideCa?.trim() ? fields.purchasedInsideOrOutsideCa : null;
}

function selectedPurchasedFromLegacy(fields: ApiReg343Fields): string | null {
  const parts: string[] = [];
  if (fields.purchasedFromDealer === true) parts.push("Dealer");
  if (fields.purchasedFromPrivateParty === true) parts.push("Private Party");
  if (fields.purchasedFromDismantler === true) parts.push("Dismantler");
  if (fields.purchasedFromImmediateFamily === true) parts.push("Immediate Family Member");
  if (parts.length > 0) return parts.join(" / ");
  return fields.purchasedFrom?.trim() ? fields.purchasedFrom : null;
}

/** Dual-write legacy scalars before flat PUT. */
export function prepareReg343PutPayload(fields: ApiReg343Fields): ApiReg343Fields {
  const next: ApiReg343Fields = structuredClone(fields);

  next.vehicleType = selectedVehicleTypeLegacy(next);
  next.weightActualOrEstimated = selectedWeightLegacy(next);
  next.odometerContext = selectedOdometerContextLegacy(next);
  next.odometerUnit = selectedOdometerUnitLegacy(next);
  next.purchasedNewOrUsed = selectedNewOrUsedLegacy(next);
  next.purchasedInsideOrOutsideCa = selectedInsideOutsideLegacy(next);
  next.purchasedFrom = selectedPurchasedFromLegacy(next);

  const coOwners = (next.coOwners ?? []).filter(hasCoOwnerContent);
  next.coOwners = coOwners.length > 0 ? coOwners : null;

  const first = coOwners[0];
  if (first) {
    next.coOwnerName = first.name ?? null;
    next.coOwnerDriverLicenseOrId = first.driverLicenseOrId ?? null;
    next.coOwnerAndOr = first.andOr ?? null;
  } else {
    // Preserve explicit clears when user removed all co-owners.
    if (fields.coOwners != null) {
      next.coOwnerName = null;
      next.coOwnerDriverLicenseOrId = null;
      next.coOwnerAndOr = null;
    }
  }

  const certifiers = (next.coOwnerCertifiers ?? []).filter(hasCertifierContent);
  next.coOwnerCertifiers = certifiers.length > 0 ? certifiers : null;

  return next;
}

export function clearOtherVehicleTypes(
  fields: ApiReg343Fields,
  selected: Reg343VehicleTypeKey,
): Pick<ApiReg343Fields, Reg343VehicleTypeKey> {
  const next = {} as Pick<ApiReg343Fields, Reg343VehicleTypeKey>;
  for (const opt of REG343_VEHICLE_TYPE_OPTIONS) {
    next[opt.key] = opt.key === selected ? true : false;
  }
  return next;
}
