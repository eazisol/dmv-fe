import type {
  ApiReg227Fields,
  ApiReg227LegalOwnerEntry,
} from "@/lib/api/services/document-scans";

export function emptyReg227LegalOwnerEntry(): ApiReg227LegalOwnerEntry {
  return {
    printedName: null,
    email: null,
    signaturePresent: null,
  };
}

function hasLegalOwnerContent(entry: ApiReg227LegalOwnerEntry | null | undefined): boolean {
  if (!entry) return false;
  return Boolean(
    entry.printedName?.trim() ||
      entry.email?.trim() ||
      entry.signaturePresent === true,
  );
}

/** Normalize list for UI; seed from legacy email when array is empty. */
export function hydrateReg227Fields(fields: ApiReg227Fields): ApiReg227Fields {
  const next: ApiReg227Fields = structuredClone(fields);

  const existing = (next.legalOwners ?? []).filter(hasLegalOwnerContent);
  if (existing.length > 0) {
    next.legalOwners = existing;
  } else if (next.legalOwnerEmail?.trim()) {
    next.legalOwners = [
      {
        printedName: null,
        email: next.legalOwnerEmail ?? null,
        signaturePresent: null,
      },
    ];
  } else {
    next.legalOwners = next.legalOwners?.length ? next.legalOwners : null;
  }

  return next;
}

/** Drop empty list rows and dual-write first entry email to legacy scalar. */
export function prepareReg227PutPayload(fields: ApiReg227Fields): ApiReg227Fields {
  const next: ApiReg227Fields = structuredClone(fields);

  const legalOwners = (next.legalOwners ?? []).filter(hasLegalOwnerContent);
  next.legalOwners = legalOwners.length > 0 ? legalOwners : null;

  const first = legalOwners[0];
  if (first) {
    if (first.email?.trim()) {
      next.legalOwnerEmail = first.email;
    }
  } else if (fields.legalOwners != null) {
    // Preserve explicit clears when user removed all entries.
    next.legalOwnerEmail = null;
  }

  return next;
}
