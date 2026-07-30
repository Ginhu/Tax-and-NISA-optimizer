export function socialInsurance(gross) {
  const health     = Math.round(gross * 0.0495);
  const pension    = Math.round(gross * 0.0915);
  const employment = Math.round(gross * 0.006);
  return { health, pension, employment, total: health + pension + employment };
}
export function employmentIncomeDeduction(gross) { /* TODO */ }
export function nationalBasicDeduction(netIncomeForBasic) { /* TODO */ }
export function residentBasicDeduction(netIncomeForBasic) { /* TODO */ }
export function nationalIncomeTax(taxable) { /* TODO */ }
export function simulateNisa(monthly, annualReturnPct, years) { /* TODO */ }
export function quotaUsageThisYear(monthly) { /* TODO */ }
