import { test } from "node:test";
import assert from "node:assert/strict";
import {
  bmi,
  bmiCategory,
  bodySurfaceAreaMosteller,
  creatinineClearanceCockcroftGault,
  egfrCkdEpi2021,
  meanArterialPressure,
  correctedCalcium,
  anionGap,
  calculatedOsmolality,
  correctedSodiumForGlucose,
  idealBodyWeightDevine,
  weightBasedDose,
} from "../src/index.js";

// Reference values below were calculated by hand from the published
// equations, independently of this implementation.
function close(actual, expected, tolerance = 0.01) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `expected ${actual} to be within ${tolerance} of ${expected}`
  );
}

test("bmi: 70 kg / 1.75 m = 22.86", () => {
  close(bmi(70, 1.75), 22.857, 0.001);
  assert.equal(bmiCategory(bmi(70, 1.75)), "normal");
});

test("bmiCategory WHO cut-offs", () => {
  assert.equal(bmiCategory(17), "underweight");
  assert.equal(bmiCategory(18.5), "normal");
  assert.equal(bmiCategory(25), "overweight");
  assert.equal(bmiCategory(30), "obesity-class-1");
  assert.equal(bmiCategory(35), "obesity-class-2");
  assert.equal(bmiCategory(40), "obesity-class-3");
});

test("bmi rejects height in centimeters and invalid input", () => {
  assert.throws(() => bmi(70, 175), RangeError);
  assert.throws(() => bmi(0, 1.75), RangeError);
  assert.throws(() => bmi(Number.NaN, 1.75), TypeError);
  assert.throws(() => bmi("70", 1.75), TypeError);
});

test("bodySurfaceAreaMosteller: 70 kg, 170 cm = 1.82 m2", () => {
  close(bodySurfaceAreaMosteller(70, 170), 1.818, 0.001);
  assert.throws(() => bodySurfaceAreaMosteller(70, 1.7), RangeError);
});

test("Cockcroft-Gault: 60 y, 70 kg, Scr 1.0 -> 77.8 (M) / 66.1 (F)", () => {
  close(
    creatinineClearanceCockcroftGault({ ageYears: 60, weightKg: 70, serumCreatinineMgDl: 1.0, sex: "male" }),
    77.78
  );
  close(
    creatinineClearanceCockcroftGault({ ageYears: 60, weightKg: 70, serumCreatinineMgDl: 1.0, sex: "female" }),
    66.11
  );
  assert.throws(
    () => creatinineClearanceCockcroftGault({ ageYears: 60, weightKg: 70, serumCreatinineMgDl: 0, sex: "male" }),
    RangeError
  );
  assert.throws(
    () => creatinineClearanceCockcroftGault({ ageYears: 60, weightKg: 70, serumCreatinineMgDl: 1, sex: "x" }),
    RangeError
  );
});

test("eGFR CKD-EPI 2021 reference values", () => {
  close(egfrCkdEpi2021({ ageYears: 60, serumCreatinineMgDl: 1.0, sex: "male" }), 86.16);
  close(egfrCkdEpi2021({ ageYears: 60, serumCreatinineMgDl: 0.8, sex: "female" }), 84.3);
  close(egfrCkdEpi2021({ ageYears: 40, serumCreatinineMgDl: 0.9, sex: "male" }), 110.73);
  assert.throws(() => egfrCkdEpi2021({ ageYears: 12, serumCreatinineMgDl: 0.6, sex: "female" }), RangeError);
});

test("meanArterialPressure: 120/80 = 93.3", () => {
  close(meanArterialPressure(120, 80), 93.33);
  assert.throws(() => meanArterialPressure(80, 120), RangeError);
});

test("correctedCalcium: Ca 8.0, albumin 2.5 -> 9.2", () => {
  close(correctedCalcium({ measuredCalciumMgDl: 8.0, albuminGdl: 2.5 }), 9.2, 0.0001);
  close(correctedCalcium({ measuredCalciumMgDl: 9.5, albuminGdl: 4.0 }), 9.5, 0.0001);
});

test("anionGap with and without potassium", () => {
  close(anionGap({ sodiumMeqL: 140, chlorideMeqL: 104, bicarbonateMeqL: 24 }), 12, 0.0001);
  close(
    anionGap({ sodiumMeqL: 140, potassiumMeqL: 4, chlorideMeqL: 104, bicarbonateMeqL: 24, includePotassium: true }),
    16,
    0.0001
  );
  assert.throws(
    () => anionGap({ sodiumMeqL: 140, chlorideMeqL: 104, bicarbonateMeqL: 24, includePotassium: true }),
    TypeError
  );
});

test("calculatedOsmolality: Na 140, glucose 90, BUN 14 = 290", () => {
  close(calculatedOsmolality({ sodiumMeqL: 140, glucoseMgDl: 90, bunMgDl: 14 }), 290, 0.0001);
  // urea 29.96 mg/dL corresponds to BUN 14 mg/dL (29.96 / 2.14 = 14)
  close(calculatedOsmolality({ sodiumMeqL: 140, glucoseMgDl: 90, ureaMgDl: 29.96 }), 290, 0.01);
  assert.throws(() => calculatedOsmolality({ sodiumMeqL: 140, glucoseMgDl: 90 }), RangeError);
  assert.throws(
    () => calculatedOsmolality({ sodiumMeqL: 140, glucoseMgDl: 90, bunMgDl: 14, ureaMgDl: 30 }),
    RangeError
  );
});

test("correctedSodiumForGlucose (Katz): Na 130, glucose 400 -> 134.8", () => {
  close(correctedSodiumForGlucose({ measuredSodiumMeqL: 130, glucoseMgDl: 400 }), 134.8, 0.0001);
  close(correctedSodiumForGlucose({ measuredSodiumMeqL: 138, glucoseMgDl: 90 }), 138, 0.0001);
});

test("idealBodyWeightDevine: M 170 cm = 65.9 kg, F 160 cm = 52.4 kg", () => {
  close(idealBodyWeightDevine({ heightCm: 170, sex: "male" }), 65.94);
  close(idealBodyWeightDevine({ heightCm: 160, sex: "female" }), 52.38);
});

test("weightBasedDose applies ceiling and reports capping", () => {
  assert.deepEqual(weightBasedDose({ weightKg: 20, dosePerKg: 15, maxDose: 1000 }), {
    dose: 300,
    capped: false,
    uncappedDose: 300,
  });
  assert.deepEqual(weightBasedDose({ weightKg: 80, dosePerKg: 15, maxDose: 1000 }), {
    dose: 1000,
    capped: true,
    uncappedDose: 1200,
  });
  assert.deepEqual(weightBasedDose({ weightKg: 10, dosePerKg: 2 }), {
    dose: 20,
    capped: false,
    uncappedDose: 20,
  });
  assert.throws(() => weightBasedDose({ weightKg: -1, dosePerKg: 15 }), RangeError);
});
