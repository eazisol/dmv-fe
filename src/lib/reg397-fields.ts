import type {
  ApiReg397Fields,
  ApiReg397PurchaserAddressEntry,
} from "@/lib/api/services/document-scans";

export function emptyReg397PurchaserAddressEntry(): ApiReg397PurchaserAddressEntry {
  return {
    businessSelected: null,
    residenceSelected: null,
    address: null,
    aptSteNo: null,
    city: null,
    state: null,
    zip: null,
  };
}

function hasPurchaserAddressContent(
  entry: ApiReg397PurchaserAddressEntry | null | undefined,
): boolean {
  if (!entry) return false;
  return Boolean(
    entry.businessSelected === true ||
      entry.residenceSelected === true ||
      entry.address?.trim() ||
      entry.aptSteNo?.trim() ||
      entry.city?.trim() ||
      entry.state?.trim() ||
      entry.zip?.trim(),
  );
}

function hasLegacyPhysicalAddress(fields: ApiReg397Fields): boolean {
  return Boolean(
    fields.purchaserPhysicalAddress?.trim() ||
      fields.purchaserAptSteNo?.trim() ||
      fields.purchaserCity?.trim() ||
      fields.purchaserState?.trim() ||
      fields.purchaserZip?.trim(),
  );
}

function selectedCostLineAOption(fields: ApiReg397Fields): string | null {
  const parts: string[] = [];
  if (fields.costCompleteVehicleSelected === true) parts.push("Complete Vehicle");
  if (fields.costChassisOnlySelected === true) parts.push("Chassis Only");
  if (fields.costCabAndChassisSelected === true) parts.push("Cab and Chassis");
  if (parts.length > 0) return parts.join(" / ");
  return fields.costLineAOption?.trim() ? fields.costLineAOption : null;
}

/** Normalize GET payload for edit/view (seed addresses, Yes/No pair). */
export function hydrateReg397Fields(
  fields: ApiReg397Fields | null | undefined,
): ApiReg397Fields {
  const next: ApiReg397Fields = structuredClone(fields ?? ({} as ApiReg397Fields));

  const existing = (next.purchaserAddresses ?? []).filter(hasPurchaserAddressContent);
  if (existing.length > 0) {
    next.purchaserAddresses = existing;
  } else if (hasLegacyPhysicalAddress(next)) {
    next.purchaserAddresses = [
      {
        businessSelected: null,
        residenceSelected: null,
        address: next.purchaserPhysicalAddress ?? null,
        aptSteNo: next.purchaserAptSteNo ?? null,
        city: next.purchaserCity ?? null,
        state: next.purchaserState ?? null,
        zip: next.purchaserZip ?? null,
      },
    ];
  } else {
    next.purchaserAddresses = next.purchaserAddresses ?? null;
  }

  if (next.passengerVehicleForHireNo == null && next.passengerVehicleForHire === false) {
    next.passengerVehicleForHireNo = true;
  }

  return next;
}

/** Dual-write legacy scalars before flat PUT. */
export function prepareReg397PutPayload(fields: ApiReg397Fields): ApiReg397Fields {
  const next: ApiReg397Fields = structuredClone(fields);

  const addresses = (next.purchaserAddresses ?? []).filter(hasPurchaserAddressContent);
  next.purchaserAddresses = addresses.length > 0 ? addresses : null;

  const first = addresses[0];
  if (first) {
    next.purchaserPhysicalAddress = first.address ?? null;
    next.purchaserAptSteNo = first.aptSteNo ?? null;
    next.purchaserCity = first.city ?? null;
    next.purchaserState = first.state ?? null;
    next.purchaserZip = first.zip ?? null;
  } else if (fields.purchaserAddresses != null) {
    // Preserve explicit clears when user removed all addresses.
    next.purchaserPhysicalAddress = null;
    next.purchaserAptSteNo = null;
    next.purchaserCity = null;
    next.purchaserState = null;
    next.purchaserZip = null;
  }

  if (next.passengerVehicleForHire === true) {
    next.passengerVehicleForHireNo = false;
  } else if (next.passengerVehicleForHireNo === true) {
    next.passengerVehicleForHire = false;
  }

  next.costLineAOption = selectedCostLineAOption(next);

  return next;
}

export function ensureReg397PurchaserAddresses(
  fields: ApiReg397Fields,
): ApiReg397PurchaserAddressEntry[] {
  const list = fields.purchaserAddresses ?? [];
  if (list.length > 0) return list;
  return [emptyReg397PurchaserAddressEntry()];
}
