# clinical-calculators-br

[![CI](https://github.com/Rodrygosl/clinical-calculators-br/actions/workflows/ci.yml/badge.svg)](https://github.com/Rodrygosl/clinical-calculators-br/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Zero-dependency JavaScript library of clinical calculators based on
published equations, with explicit units, strict input validation and
automated tests. Documentation in English and Brazilian Portuguese.

Biblioteca JavaScript sem dependências de calculadoras clínicas baseadas em
equações publicadas, com unidades explícitas, validação rigorosa de entrada
e testes automatizados.

> **⚠️ Educational tool only / Ferramenta educacional.**
> Results do not replace clinical judgment, local protocols or laboratory
> reference ranges. Always verify inputs, units and patient context before
> any clinical decision.
> Os resultados não substituem o julgamento clínico, protocolos locais ou
> valores de referência do laboratório. Confira sempre os dados, as unidades
> e o contexto do paciente antes de qualquer decisão clínica.

## Why / Por quê

Clinical calculators are often copy-pasted into apps with no source, no unit
discipline and no tests — a silent unit mistake (height in cm instead of m,
urea instead of BUN) becomes a wrong clinical number. This library takes the
opposite approach:

- Every equation cites its published source in code and in the table below.
- Parameter names carry their units (`weightKg`, `serumCreatinineMgDl`).
- Invalid input throws (`TypeError` / `RangeError`) instead of returning a
  plausible-looking wrong number.
- Each calculator has tests with hand-calculated reference values.

## Usage / Uso

Requires Node.js >= 18 (or any modern browser with ES modules).

```js
import {
  bmi,
  bmiCategory,
  egfrCkdEpi2021,
  creatinineClearanceCockcroftGault,
  weightBasedDose,
} from "clinical-calculators-br";

bmi(70, 1.75); // 22.857... kg/m^2
bmiCategory(22.857); // "normal"

egfrCkdEpi2021({ ageYears: 60, serumCreatinineMgDl: 1.0, sex: "male" });
// 86.16 mL/min/1.73 m^2

creatinineClearanceCockcroftGault({
  ageYears: 60,
  weightKg: 70,
  serumCreatinineMgDl: 1.0,
  sex: "female",
}); // 66.11 mL/min

weightBasedDose({ weightKg: 80, dosePerKg: 15, maxDose: 1000 });
// { dose: 1000, capped: true, uncappedDose: 1200 }
```

Invalid input fails loudly:

```js
bmi(70, 175); // RangeError: heightM looks like centimeters, not meters
```

## Calculators / Calculadoras

| Function | Result | Equation source |
| --- | --- | --- |
| `bmi(weightKg, heightM)` | kg/m² | WHO anthropometry |
| `bmiCategory(bmiValue)` | adult category label | WHO cut-offs |
| `bodySurfaceAreaMosteller(weightKg, heightCm)` | m² | Mosteller, NEJM 1987 |
| `creatinineClearanceCockcroftGault({ageYears, weightKg, serumCreatinineMgDl, sex})` | mL/min | Cockcroft & Gault, Nephron 1976 |
| `egfrCkdEpi2021({ageYears, serumCreatinineMgDl, sex})` | mL/min/1.73 m², no race coefficient | Inker et al., NEJM 2021 |
| `meanArterialPressure(systolicMmHg, diastolicMmHg)` | mmHg | standard definition |
| `correctedCalcium({measuredCalciumMgDl, albuminGdl})` | mg/dL | Payne et al., BMJ 1973 |
| `anionGap({sodiumMeqL, chlorideMeqL, bicarbonateMeqL, potassiumMeqL?, includePotassium?})` | mEq/L | standard definition |
| `calculatedOsmolality({sodiumMeqL, glucoseMgDl, bunMgDl \| ureaMgDl})` | mOsm/kg | standard formula; urea converted via BUN = urea / 2.14 |
| `correctedSodiumForGlucose({measuredSodiumMeqL, glucoseMgDl})` | mEq/L | Katz, NEJM 1973 |
| `idealBodyWeightDevine({heightCm, sex})` | kg | Devine, 1974 |
| `weightBasedDose({weightKg, dosePerKg, maxDose?})` | `{ dose, capped, uncappedDose }` | arithmetic with ceiling; prescriber chooses parameters from the drug label |
| `estimatedAverageGlucose(hba1cPercent)` | mg/dL | Nathan et al. (ADAG), Diabetes Care 2008 |
| `qsofaScore({respiratoryRatePerMin, glasgowComaScale, systolicBpMmHg})` | 0–3 points + per-criterion breakdown | Singer et al. (Sepsis-3), JAMA 2016 |
| `albuminCorrectedAnionGap({sodiumMeqL, chlorideMeqL, bicarbonateMeqL, albuminGdl})` | mEq/L | Figge et al., J Lab Clin Med 1998 |

### Limitations / Limitações

- Adult equations only where stated (CKD-EPI 2021 and BMI categories are not
  validated for children; Cockcroft-Gault assumes stable creatinine).
- Estimates are not measurements: eGFR/CrCl assume steady-state creatinine
  and a standardized assay.
- Corrected calcium is an approximation; ionized calcium is preferred.
- `weightBasedDose` only does arithmetic. It does not know any drug.
- qSOFA ≥ 2 is a risk prompt in suspected infection, not a diagnosis; it must not delay resuscitation.
- eAG is a ~3-month population average and is unreliable when red-cell
  turnover is altered (anemia, transfusion, hemoglobin variants, pregnancy).

## Development / Desenvolvimento

```bash
npm test   # node --test, no dependencies to install
```

## Contributing / Como contribuir

Issues and pull requests are welcome — especially new calculators **with a
published source and hand-calculated test values**, and corrections with
references. See [CONTRIBUTING.md](CONTRIBUTING.md).

Contribuições são bem-vindas, principalmente novas calculadoras **com fonte
publicada e valores de teste calculados à mão**. Veja
[CONTRIBUTING.md](CONTRIBUTING.md).

## License / Licença

[MIT](LICENSE) © Rodrigo Da Silva Luz
