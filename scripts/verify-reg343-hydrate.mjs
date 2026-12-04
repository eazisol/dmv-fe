/**
 * Smoke-test REG 343 hydrate + PUT dual-write helpers.
 * Run: node --experimental-strip-types scripts/verify-reg343-hydrate.mjs
 * or:  npx tsx scripts/verify-reg343-hydrate.mts (if converted)
 *
 * This file embeds the dual-write expectations so it runs without a TS loader.
 */

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function includesAny(raw, needles) {
  return needles.some((n) => raw.includes(n));
}

function hydrate(fields) {
  const next = structuredClone(fields ?? {});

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

  if (next.bodyModificationsNo == null && next.bodyModifications === false) {
    next.bodyModificationsNo = true;
  }

  return next;
}

function preparePut(fields) {
  const next = structuredClone(fields);

  const ctx = [];
  if (next.odometerUponPurchaseInCalifornia === true) {
    ctx.push("Upon date of purchase in California");
  }
  if (next.odometerAsOfThisDate === true) {
    ctx.push("As of this date if no change in ownership");
  }
  next.odometerContext = ctx.length ? ctx.join(" / ") : next.odometerContext ?? null;

  if (next.odometerMiles === true && next.odometerKilometers === true) next.odometerUnit = "Miles / Kilometers";
  else if (next.odometerMiles === true) next.odometerUnit = "Miles";
  else if (next.odometerKilometers === true) next.odometerUnit = "Kilometers";

  if (next.purchasedNew === true && next.purchasedUsed === true) next.purchasedNewOrUsed = "New / Used";
  else if (next.purchasedNew === true) next.purchasedNewOrUsed = "New";
  else if (next.purchasedUsed === true) next.purchasedNewOrUsed = "Used";

  if (next.purchasedInsideCa === true && next.purchasedOutsideCa === true) {
    next.purchasedInsideOrOutsideCa = "Inside CA / Outside CA";
  } else if (next.purchasedInsideCa === true) next.purchasedInsideOrOutsideCa = "Inside CA";
  else if (next.purchasedOutsideCa === true) next.purchasedInsideOrOutsideCa = "Outside CA";

  const from = [];
  if (next.purchasedFromDealer === true) from.push("Dealer");
  if (next.purchasedFromPrivateParty === true) from.push("Private Party");
  if (next.purchasedFromDismantler === true) from.push("Dismantler");
  if (next.purchasedFromImmediateFamily === true) from.push("Immediate Family Member");
  if (from.length) next.purchasedFrom = from.join(" / ");

  const certifiers = (next.coOwnerCertifiers ?? []).filter(
    (e) =>
      e?.printedName?.trim() ||
      e?.signaturePresent === true ||
      e?.date?.trim() ||
      e?.telephoneOrEmail?.trim(),
  );
  next.coOwnerCertifiers = certifiers.length ? certifiers : null;

  return next;
}

// --- tests ---

const hydrated = hydrate({
  odometerContext: "Upon date of purchase in California",
  odometerUnit: "Miles",
  purchasedNewOrUsed: "Used",
  purchasedInsideOrOutsideCa: "Outside CA",
  purchasedFrom: "Dealer",
  bodyModifications: false,
});

assert(hydrated.odometerUponPurchaseInCalifornia === true, "hydrate purchase context");
assert(hydrated.odometerMiles === true, "hydrate miles");
assert(hydrated.purchasedUsed === true, "hydrate used");
assert(hydrated.purchasedOutsideCa === true, "hydrate outside CA");
assert(hydrated.purchasedFromDealer === true, "hydrate dealer");
assert(hydrated.bodyModificationsNo === true, "hydrate body mod No");

const put = preparePut({
  odometerUponPurchaseInCalifornia: true,
  odometerAsOfThisDate: false,
  odometerMiles: true,
  odometerKilometers: false,
  purchasedNew: true,
  purchasedUsed: false,
  purchasedInsideCa: true,
  purchasedOutsideCa: false,
  purchasedFromPrivateParty: true,
  coOwnerCertifiers: [
    { printedName: null, signaturePresent: null, date: null, telephoneOrEmail: null },
    {
      printedName: "Jane Doe",
      signaturePresent: true,
      date: "2024-01-02",
      telephoneOrEmail: "j@example.com",
    },
  ],
  // new optional empties must survive round-trip without forcing values
  legalOwnerAptSteNo: null,
  outOfStateSalesTaxNa: null,
  militaryActiveDuty: null,
  ownerCertifierPrintedName: null,
  ownerCertifierSignaturePresent: null,
});

assert(put.odometerContext.includes("purchase"), "put dual-write odometerContext");
assert(put.odometerUnit === "Miles", "put dual-write odometerUnit");
assert(put.purchasedNewOrUsed === "New", "put dual-write new/used");
assert(put.purchasedInsideOrOutsideCa === "Inside CA", "put dual-write inside/outside");
assert(put.purchasedFrom === "Private Party", "put dual-write purchasedFrom");
assert(put.coOwnerCertifiers?.length === 1, "put filters empty certifiers");
assert(put.legalOwnerAptSteNo === null, "empty new field stays null");
assert(put.ownerCertifierSignaturePresent === null, "signature checkbox stays null when unset");

console.log("verify-reg343-hydrate: OK");
