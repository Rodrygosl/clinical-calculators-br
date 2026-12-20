# Contributing / Como contribuir

Thanks for helping make clinical arithmetic safer. Obrigado por ajudar a
tornar os cálculos clínicos mais seguros.

## Ground rules

1. **Every calculator needs a published source** (journal article, guideline
   or standard reference), cited in the code comment and in the README table.
   Write the equation in your own words; never copy protected text.
2. **Units in parameter names** (`weightKg`, `glucoseMgDl`). No bare numbers
   with ambiguous units.
3. **Validate input.** Non-finite or physiologically impossible values must
   throw `TypeError`/`RangeError`, never return a silent wrong number.
4. **Tests with hand-calculated values.** Compute at least one reference
   value independently (by hand or from the source paper's examples) and
   assert it in `test/index.test.js`. Include at least one invalid-input test.
5. **No patient data, ever.** Examples and tests use fictional values only.
6. **Educational framing.** New calculators must document limitations
   (population, assumptions) in the code comment.

## Workflow

```bash
npm test          # must pass before and after your change
```

- Open an issue first for a new calculator, naming the equation and source.
- Keep pull requests small: one calculator or one fix per PR.
- Update the README table in the same PR.

## Reporting a wrong result

Open a "Calculator bug" issue with: function name, exact inputs, the result
you got, the result you expected, and your reference. Patient-identifying
information must not be included.
