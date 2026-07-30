export function socialInsurance(gross) {
  const health     = Math.round(gross * 0.0495);
  const pension    = Math.round(gross * 0.0915);
  const employment = Math.round(gross * 0.006);
  return { health, pension, employment, total: health + pension + employment };
}
export function employmentIncomeDeduction(gross) {
  if (gross <= 1_625_000) return 550_000;
  if (gross <= 1_800_000) return Math.round(gross * 0.4  - 100_000);
  if (gross <= 3_600_000) return Math.round(gross * 0.3  + 80_000);
  if (gross <= 6_600_000) return Math.round(gross * 0.2  + 440_000);
  if (gross <= 8_500_000) return Math.round(gross * 0.1  + 1_100_000);
  return 1_950_000;
}
export function nationalBasicDeduction(netIncomeForBasic) {
  if (netIncomeForBasic <= 24_000_000) return 480_000;
  if (netIncomeForBasic <= 24_500_000) return 320_000;
  if (netIncomeForBasic <= 25_000_000) return 160_000;
  return 0;
}

export function residentBasicDeduction(netIncomeForBasic) {
  if (netIncomeForBasic <= 24_000_000) return 430_000;
  if (netIncomeForBasic <= 24_500_000) return 290_000;
  if (netIncomeForBasic <= 25_000_000) return 150_000;
  return 0;
}
// Simplification: assumes standard-tier spouse (spouse income ≤¥1.33M, taxpayer income ≤¥9M).
// Does not model the full spousal-deduction phase-out table for higher taxpayer incomes.
export function spousalDeduction(marital) {
  if (marital === 'spouse') return { national: 380_000, resident: 330_000 };
  return { national: 0, resident: 0 };
}

// Simplification: applies general rate (¥380k national / ¥330k resident) for every dependent.
// Does not distinguish specific dependents age 19–22 (¥630k national) or elderly 70+ (¥580k/¥480k).
export function dependentDeduction(dependents) {
  return { national: dependents * 380_000, resident: dependents * 330_000 };
}

export function floorTo1000(n) {
  return Math.floor(n / 1_000) * 1_000;
}

export function nationalIncomeTax(taxable) { /* TODO */ }
export function simulateNisa(monthly, annualReturnPct, years) { /* TODO */ }
export function quotaUsageThisYear(monthly) { /* TODO */ }
