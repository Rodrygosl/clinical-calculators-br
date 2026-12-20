/**
 * clinical-calculators-br
 *
 * Zero-dependency clinical calculators with published equations, explicit
 * units and strict input validation.
 *
 * EDUCATIONAL TOOL ONLY. Results do not replace clinical judgment, local
 * protocols or laboratory reference ranges. Always verify inputs, units and
 * patient context before any clinical decision.
 *
 * Every function throws TypeError for non-finite / wrong-type input and
 * RangeError for physiologically impossible values, instead of silently
 * returning a misleading number.
 */

function requireFinite(name, value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number, received: ${String(value)}`);
  }
  return value;
}

function requirePositive(name, value) {
  requireFinite(name, value);
  if (value <= 0) {
    throw new RangeError(`${name} must be > 0, received: ${value}`);
  }
  return value;
}

function requireNonNegative(name, value) {
  requireFinite(name, value);
  if (value < 0) {
    throw new RangeError(`${name} must be >= 0, received: ${value}`);
  }
  return value;
}

function normalizeSex(sex) {
  if (typeof sex !== "string") {
    throw new TypeError(`sex must be "female" or "male", received: ${String(sex)}`);
  }
  const s = sex.trim().toLowerCase();
  if (s === "female" || s === "f") return "female";
  if (s === "male" || s === "m") return "male";
  throw new RangeError(`sex must be "female" or "male", received: ${sex}`);
}

function requireAgeYears(ageYears) {
  requirePositive("ageYears", ageYears);
  if (ageYears > 130) {
    throw new RangeError(`ageYears looks implausible (> 130), received: ${ageYears}`);
  }
  return ageYears;
}

/**
 * Body mass index (BMI / IMC), kg/m^2.
 * BMI = weightKg / heightM^2. (WHO anthropometry reference.)
 */
export function bmi(weightKg, heightM) {
  requirePositive("weightKg", weightKg);
  requirePositive("heightM", heightM);
  if (heightM > 3) {
    throw new RangeError(
      `heightM looks like centimeters, not meters (received ${heightM}). Convert to meters first.`
    );
  }
  return weightKg / heightM ** 2;
}

/** Adult BMI category label (WHO cut-offs). Not valid for children/pregnancy. */
export function bmiCategory(bmiValue) {
  requirePositive("bmiValue", bmiValue);
  if (bmiValue < 18.5) return "underweight";
  if (bmiValue < 25) return "normal";
  if (bmiValue < 30) return "overweight";
  if (bmiValue < 35) return "obesity-class-1";
  if (bmiValue < 40) return "obesity-class-2";
  return "obesity-class-3";
}

/**
 * Body surface area, Mosteller formula, m^2.
 * BSA = sqrt(heightCm * weightKg / 3600).
 * Source: Mosteller RD. N Engl J Med. 1987;317:1098.
 */
export function bodySurfaceAreaMosteller(weightKg, heightCm) {
  requirePositive("weightKg", weightKg);
  requirePositive("heightCm", heightCm);
  if (heightCm < 30 || heightCm > 300) {
    throw new RangeError(`heightCm looks implausible, received: ${heightCm}`);
  }
  return Math.sqrt((heightCm * weightKg) / 3600);
}

/**
 * Creatinine clearance estimate, Cockcroft-Gault, mL/min.
 * CrCl = ((140 - age) * weightKg) / (72 * Scr[mg/dL]), x0.85 if female.
 * Source: Cockcroft DW, Gault MH. Nephron. 1976;16:31-41.
 * Note: derived in a 1970s inpatient cohort; tends to overestimate at high
 * GFR and with non-steady-state creatinine. Not adjusted for body surface.
 */
export function creatinineClearanceCockcroftGault({ ageYears, weightKg, serumCreatinineMgDl, sex }) {
  requireAgeYears(ageYears);
  if (ageYears >= 140) throw new RangeError("ageYears must be < 140 for Cockcroft-Gault");
  requirePositive("weightKg", weightKg);
  requirePositive("serumCreatinineMgDl", serumCreatinineMgDl);
  const s = normalizeSex(sex);
  const crCl = ((140 - ageYears) * weightKg) / (72 * serumCreatinineMgDl);
  return s === "female" ? crCl * 0.85 : crCl;
}

/**
 * eGFR, CKD-EPI 2021 equation without race, mL/min/1.73 m^2.
 * eGFR = 142 * min(Scr/k,1)^alpha * max(Scr/k,1)^-1.200 * 0.9938^age
 *        (x1.012 if female), where k = 0.7 (female) / 0.9 (male) and
 *        alpha = -0.241 (female) / -0.302 (male). Scr in mg/dL.
 * Source: Inker LA et al. N Engl J Med. 2021;385:1737-1749.
 * Adults only; assumes stable creatinine and standardized assay.
 */
export function egfrCkdEpi2021({ ageYears, serumCreatinineMgDl, sex }) {
  requireAgeYears(ageYears);
  if (ageYears < 18) {
    throw new RangeError("CKD-EPI 2021 is an adult equation; ageYears must be >= 18");
  }
  requirePositive("serumCreatinineMgDl", serumCreatinineMgDl);
  const s = normalizeSex(sex);
  const kappa = s === "female" ? 0.7 : 0.9;
  const alpha = s === "female" ? -0.241 : -0.302;
  const ratio = serumCreatinineMgDl / kappa;
  const egfr =
    142 *
    Math.min(ratio, 1) ** alpha *
    Math.max(ratio, 1) ** -1.2 *
    0.9938 ** ageYears;
  return s === "female" ? egfr * 1.012 : egfr;
}

/**
 * Mean arterial pressure, mmHg.
 * MAP = (systolic + 2 * diastolic) / 3.
 */
export function meanArterialPressure(systolicMmHg, diastolicMmHg) {
  requirePositive("systolicMmHg", systolicMmHg);
  requirePositive("diastolicMmHg", diastolicMmHg);
  if (systolicMmHg <= diastolicMmHg) {
    throw new RangeError(
      `systolicMmHg (${systolicMmHg}) must be greater than diastolicMmHg (${diastolicMmHg})`
    );
  }
  return (systolicMmHg + 2 * diastolicMmHg) / 3;
}

/**
 * Albumin-corrected total calcium, mg/dL.
 * Corrected Ca = measured Ca + 0.8 * (4.0 - albumin[g/dL]).
 * Source: Payne RB et al. Br Med J. 1973;4:643-646.
 * Approximation only; ionized calcium is preferred when available.
 */
export function correctedCalcium({ measuredCalciumMgDl, albuminGdl }) {
  requirePositive("measuredCalciumMgDl", measuredCalciumMgDl);
  requirePositive("albuminGdl", albuminGdl);
  return measuredCalciumMgDl + 0.8 * (4.0 - albuminGdl);
}

/**
 * Anion gap, mEq/L. AG = Na - (Cl + HCO3). Set includePotassium to use
 * AG = (Na + K) - (Cl + HCO3); reference ranges differ between the two,
 * so the choice must match your laboratory's convention.
 */
export function anionGap({ sodiumMeqL, chlorideMeqL, bicarbonateMeqL, potassiumMeqL, includePotassium = false }) {
  requirePositive("sodiumMeqL", sodiumMeqL);
  requirePositive("chlorideMeqL", chlorideMeqL);
  requirePositive("bicarbonateMeqL", bicarbonateMeqL);
  let cations = sodiumMeqL;
  if (includePotassium) {
    requirePositive("potassiumMeqL", potassiumMeqL);
    cations += potassiumMeqL;
  }
  return cations - (chlorideMeqL + bicarbonateMeqL);
}

/**
 * Calculated serum osmolality, mOsm/kg.
 * Osm = 2*Na[mEq/L] + glucose[mg/dL]/18 + BUN[mg/dL]/2.8.
 * If your lab reports urea instead of BUN, pass ureaMgDl and it is
 * converted (BUN = urea / 2.14). Pass exactly one of bunMgDl / ureaMgDl.
 */
export function calculatedOsmolality({ sodiumMeqL, glucoseMgDl, bunMgDl, ureaMgDl }) {
  requirePositive("sodiumMeqL", sodiumMeqL);
  requireNonNegative("glucoseMgDl", glucoseMgDl);
  const hasBun = bunMgDl !== undefined;
  const hasUrea = ureaMgDl !== undefined;
  if (hasBun === hasUrea) {
    throw new RangeError("Pass exactly one of bunMgDl or ureaMgDl");
  }
  const bun = hasBun ? requireNonNegative("bunMgDl", bunMgDl) : requireNonNegative("ureaMgDl", ureaMgDl) / 2.14;
  return 2 * sodiumMeqL + glucoseMgDl / 18 + bun / 2.8;
}

/**
 * Sodium corrected for hyperglycemia (Katz), mEq/L.
 * Corrected Na = measured Na + 1.6 * (glucose[mg/dL] - 100) / 100,
 * applied only when glucose > 100 mg/dL.
 * Source: Katz MA. N Engl J Med. 1973;289:843-844.
 */
export function correctedSodiumForGlucose({ measuredSodiumMeqL, glucoseMgDl }) {
  requirePositive("measuredSodiumMeqL", measuredSodiumMeqL);
  requireNonNegative("glucoseMgDl", glucoseMgDl);
  if (glucoseMgDl <= 100) return measuredSodiumMeqL;
  return measuredSodiumMeqL + (1.6 * (glucoseMgDl - 100)) / 100;
}

/**
 * Ideal body weight, Devine formula, kg.
 * IBW = 50 (male) / 45.5 (female) + 2.3 kg per inch of height over 5 ft.
 * Source: Devine BJ. Drug Intell Clin Pharm. 1974;8:650-655.
 * Historically used for some drug dosing; not a health target weight.
 */
export function idealBodyWeightDevine({ heightCm, sex }) {
  requirePositive("heightCm", heightCm);
  if (heightCm < 100 || heightCm > 250) {
    throw new RangeError(`heightCm looks implausible for Devine IBW, received: ${heightCm}`);
  }
  const s = normalizeSex(sex);
  const inchesOverFiveFeet = heightCm / 2.54 - 60;
  return (s === "female" ? 45.5 : 50) + 2.3 * inchesOverFiveFeet;
}

/**
 * Weight-based dose with an absolute ceiling.
 * dose = min(weightKg * dosePerKg, maxDose) when maxDose is provided.
 * Returns { dose, capped, uncappedDose } in the same unit as dosePerKg/maxDose.
 * This only does arithmetic; the prescriber must choose dosePerKg and the
 * ceiling from the drug label / local protocol.
 */
export function weightBasedDose({ weightKg, dosePerKg, maxDose }) {
  requirePositive("weightKg", weightKg);
  requirePositive("dosePerKg", dosePerKg);
  const uncappedDose = weightKg * dosePerKg;
  if (maxDose === undefined) {
    return { dose: uncappedDose, capped: false, uncappedDose };
  }
  requirePositive("maxDose", maxDose);
  const capped = uncappedDose > maxDose;
  return { dose: capped ? maxDose : uncappedDose, capped, uncappedDose };
}
