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

const NAT_BRACKETS = [
  { max: 1_950_000,  rate: 0.05, deduction: 0 },
  { max: 3_300_000,  rate: 0.10, deduction: 97_500 },
  { max: 6_950_000,  rate: 0.20, deduction: 427_500 },
  { max: 9_000_000,  rate: 0.23, deduction: 636_000 },
  { max: 18_000_000, rate: 0.33, deduction: 1_536_000 },
  { max: 40_000_000, rate: 0.40, deduction: 2_796_000 },
  { max: Infinity,   rate: 0.45, deduction: 4_796_000 },
];

// Simplification: does not add the 2.1% reconstruction surtax on top of national income tax.
export function nationalIncomeTax(taxable) {
  const bracket = NAT_BRACKETS.find(b => taxable <= b.max);
  return Math.round(taxable * bracket.rate - bracket.deduction);
}
// Simplification: flat 10% (6% municipal + 4% prefectural). Omits the ~¥5,000 per-capita levy.
// Treats resident tax as same-year income (real system uses prior-year income — intentional for simulation).
export function residentTax(residentTaxableIncome) {
  return Math.round(residentTaxableIncome * 0.10);
}

export function takeHomePay(gross, socialInsuranceTotal, nationalTax, residentTaxAmt) {
  return gross - socialInsuranceTotal - nationalTax - residentTaxAmt;
}

export function computeIncomeTax(gross, marital, dependents) {
  const si        = socialInsurance(gross);
  const eid       = employmentIncomeDeduction(gross);
  const empIncome = gross - eid;
  const natBasic  = nationalBasicDeduction(empIncome);
  const resBasic  = residentBasicDeduction(empIncome);
  const spousal   = spousalDeduction(marital);
  const dependent = dependentDeduction(dependents);

  const natTaxable = Math.max(0, floorTo1000(
    empIncome - si.total - natBasic - spousal.national - dependent.national
  ));
  const resTaxable = Math.max(0, floorTo1000(
    empIncome - si.total - resBasic - spousal.resident - dependent.resident
  ));

  const natTax = nationalIncomeTax(natTaxable);
  const resTax = residentTax(resTaxable);
  const home   = takeHomePay(gross, si.total, natTax, resTax);

  return {
    si, eid, empIncome,
    natBasic, resBasic, spousal, dependent,
    natTaxable, resTaxable,
    natTax, resTax,
    takeHome: home,
  };
}

export function furusatoCap(computedIncome) {
  const { natTaxable, resTax } = computedIncome;
  // Cap formula includes 1.021 reconstruction surtax factor (standard JP practice for cap
  // calculation), even though Module 1 omits the surtax from the actual national income tax amount.
  const bracket = NAT_BRACKETS.find(b => natTaxable <= b.max);
  const marginalRate = bracket.rate;
  return Math.round(resTax * 0.20 / (0.90 - marginalRate * 1.021) + 2000);
}

// Gift-return rate fixed at 30% (legal maximum). Actual municipality returns vary.
export function furusatoBreakdown(donation, cap, computedIncome) {
  const { natTaxable } = computedIncome;
  const bracket = NAT_BRACKETS.find(b => natTaxable <= b.max);
  const marginalRate = bracket.rate;
  const withinCap = donation <= cap;
  const giftReturnValue = Math.round(donation * 0.30);

  if (withinCap) {
    const incomeTaxReduction = Math.round((donation - 2000) * marginalRate * 1.021);
    const residentTaxReduction = (donation - 2000) - incomeTaxReduction;
    const netCost = 2000;
    const effectiveSaving = giftReturnValue - netCost;
    return { withinCap, incomeTaxReduction, residentTaxReduction, netCost, giftReturnValue, effectiveSaving };
  } else {
    const incomeTaxReduction = Math.round((cap - 2000) * marginalRate * 1.021);
    const residentTaxReduction = (cap - 2000) - incomeTaxReduction;
    const netCost = donation - cap + 2000;
    const effectiveSaving = giftReturnValue - netCost;
    return { withinCap, incomeTaxReduction, residentTaxReduction, netCost, giftReturnValue, effectiveSaving };
  }
}

export const TAXABLE_GAINS_TAX = 0.20315; // 20% national + 0.315% reconstruction surtax on gains

const NISA_ANNUAL_LIMIT = 3_600_000; // 2024+ new NISA annual contribution limit
export const NISA_LIFETIME_LIMIT = 18_000_000; // 2024+ new NISA lifetime limit

export function quotaUsageThisYear(monthly) {
  const annual = monthly * 12;
  return {
    annual,
    limit: NISA_ANNUAL_LIMIT,
    pct: Math.min(annual / NISA_ANNUAL_LIMIT, 1),
    overLimit: annual > NISA_ANNUAL_LIMIT,
  };
}

// Contributions up to NISA_LIFETIME_LIMIT go into the NISA account (tax-free growth).
// Any monthly contribution beyond the lifetime cap overflows into a taxable account.
export function simulateNisa(monthly, annualReturnPct, years) {
  const monthlyRate = annualReturnPct / 100 / 12;
  const results = [];
  let nisaBalance = 0;
  let taxableBalance = 0;
  let nisaContributed = 0;
  let taxableContributed = 0;

  for (let year = 1; year <= years; year++) {
    for (let month = 0; month < 12; month++) {
      const remainingNisa = Math.max(0, NISA_LIFETIME_LIMIT - nisaContributed);
      const nisaContrib = Math.min(monthly, remainingNisa);
      const taxableContrib = monthly - nisaContrib;

      nisaContributed += nisaContrib;
      taxableContributed += taxableContrib;

      nisaBalance = (nisaBalance + nisaContrib) * (1 + monthlyRate);
      taxableBalance = (taxableBalance + taxableContrib) * (1 + monthlyRate);
    }

    const nisaRnd = Math.round(nisaBalance);
    const taxableRnd = Math.round(taxableBalance);
    const nisaContribRnd = Math.round(nisaContributed);
    const taxableContribRnd = Math.round(taxableContributed);

    results.push({
      year,
      nisaBalance: nisaRnd,
      taxableBalance: taxableRnd,
      totalContributed: nisaContribRnd + taxableContribRnd,
      nisaContributed: nisaContribRnd,
      taxableContributed: taxableContribRnd,
      nisaGains: Math.max(0, nisaRnd - nisaContribRnd),
      taxableGains: Math.max(0, taxableRnd - taxableContribRnd),
    });
  }

  return results;
}
