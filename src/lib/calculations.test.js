import { describe, it, expect } from 'vitest';
import {
  socialInsurance,
  employmentIncomeDeduction,
  nationalBasicDeduction,
  residentBasicDeduction,
  spousalDeduction,
  dependentDeduction,
  floorTo1000,
  nationalIncomeTax,
  residentTax,
  takeHomePay,
  computeIncomeTax,
  furusatoCap,
  furusatoBreakdown,
  quotaUsageThisYear,
  TAXABLE_GAINS_TAX,
  NISA_LIFETIME_LIMIT,
  simulateNisa,
} from './calculations';


describe('socialInsurance', () => {
  it('computes health, pension, employment, total for ¥6,000,000', () => {
    const r = socialInsurance(6_000_000);
    expect(r.health).toBe(297_000);
    expect(r.pension).toBe(549_000);
    expect(r.employment).toBe(36_000);
    expect(r.total).toBe(882_000);
  });

  it('returns all zeros for gross 0', () => {
    const r = socialInsurance(0);
    expect(r.health).toBe(0);
    expect(r.pension).toBe(0);
    expect(r.employment).toBe(0);
    expect(r.total).toBe(0);
  });
});

describe('employmentIncomeDeduction', () => {
  it('returns 550,000 flat for gross ≤ 1,625,000', () => {
    expect(employmentIncomeDeduction(1_000_000)).toBe(550_000);
    expect(employmentIncomeDeduction(1_625_000)).toBe(550_000);
  });

  it('gross × 0.4 − 100,000 for 1,625,001–1,800,000', () => {
    // 1,700,000 * 0.4 - 100,000 = 580,000
    expect(employmentIncomeDeduction(1_700_000)).toBe(580_000);
  });

  it('gross × 0.3 + 80,000 for 1,800,001–3,600,000', () => {
    // 3,000,000 * 0.3 + 80,000 = 980,000
    expect(employmentIncomeDeduction(3_000_000)).toBe(980_000);
  });

  it('gross × 0.2 + 440,000 for 3,600,001–6,600,000', () => {
    // 6,000,000 * 0.2 + 440,000 = 1,640,000
    expect(employmentIncomeDeduction(6_000_000)).toBe(1_640_000);
  });

  it('gross × 0.1 + 1,100,000 for 6,600,001–8,500,000', () => {
    // 7,000,000 * 0.1 + 1,100,000 = 1,800,000
    expect(employmentIncomeDeduction(7_000_000)).toBe(1_800_000);
  });

  it('caps at 1,950,000 for gross ≥ 8,500,001', () => {
    expect(employmentIncomeDeduction(10_000_000)).toBe(1_950_000);
    expect(employmentIncomeDeduction(8_500_001)).toBe(1_950_000);
  });
});

describe('nationalBasicDeduction', () => {
  it('returns 480,000 for net income ≤ 24,000,000', () => {
    expect(nationalBasicDeduction(4_360_000)).toBe(480_000);
    expect(nationalBasicDeduction(24_000_000)).toBe(480_000);
  });

  it('returns 320,000 for 24,000,001–24,500,000', () => {
    expect(nationalBasicDeduction(24_200_000)).toBe(320_000);
  });

  it('returns 160,000 for 24,500,001–25,000,000', () => {
    expect(nationalBasicDeduction(24_700_000)).toBe(160_000);
  });

  it('returns 0 for net income > 25,000,000', () => {
    expect(nationalBasicDeduction(30_000_000)).toBe(0);
  });
});

describe('residentBasicDeduction', () => {
  it('returns 430,000 for net income ≤ 24,000,000', () => {
    expect(residentBasicDeduction(4_360_000)).toBe(430_000);
    expect(residentBasicDeduction(24_000_000)).toBe(430_000);
  });

  it('returns 290,000 for 24,000,001–24,500,000', () => {
    expect(residentBasicDeduction(24_200_000)).toBe(290_000);
  });

  it('returns 150,000 for 24,500,001–25,000,000', () => {
    expect(residentBasicDeduction(24_700_000)).toBe(150_000);
  });

  it('returns 0 for net income > 25,000,000', () => {
    expect(residentBasicDeduction(30_000_000)).toBe(0);
  });
});

describe('spousalDeduction', () => {
  it('returns national 380,000 and resident 330,000 for spouse', () => {
    expect(spousalDeduction('spouse')).toEqual({ national: 380_000, resident: 330_000 });
  });

  it('returns all zeros for single', () => {
    expect(spousalDeduction('single')).toEqual({ national: 0, resident: 0 });
  });
});

describe('dependentDeduction', () => {
  it('returns all zeros for 0 dependents', () => {
    expect(dependentDeduction(0)).toEqual({ national: 0, resident: 0 });
  });

  it('returns 380,000 national and 330,000 resident per dependent', () => {
    expect(dependentDeduction(1)).toEqual({ national: 380_000, resident: 330_000 });
    expect(dependentDeduction(2)).toEqual({ national: 760_000, resident: 660_000 });
  });
});

describe('floorTo1000', () => {
  it('floors to the nearest 1,000', () => {
    expect(floorTo1000(2_998_999)).toBe(2_998_000);
    expect(floorTo1000(2_998_000)).toBe(2_998_000);
    expect(floorTo1000(2_998_001)).toBe(2_998_000);
  });

  it('returns 0 for 0', () => {
    expect(floorTo1000(0)).toBe(0);
  });
});

describe('nationalIncomeTax', () => {
  it('5% bracket: taxable 1,000,000 → 50,000', () => {
    expect(nationalIncomeTax(1_000_000)).toBe(50_000);
  });

  it('10% bracket: taxable 2,998,000 → 202,300', () => {
    // 2,998,000 * 0.10 - 97,500 = 299,800 - 97,500 = 202,300
    expect(nationalIncomeTax(2_998_000)).toBe(202_300);
  });

  it('20% bracket: taxable 5,000,000 → 572,500', () => {
    // 5,000,000 * 0.20 - 427,500 = 1,000,000 - 427,500 = 572,500
    expect(nationalIncomeTax(5_000_000)).toBe(572_500);
  });

  it('23% bracket: taxable 9,000,000 → 1,434,000', () => {
    // 9,000,000 * 0.23 - 636,000 = 2,070,000 - 636,000 = 1,434,000
    expect(nationalIncomeTax(9_000_000)).toBe(1_434_000);
  });

  it('returns 0 for taxable income of 0', () => {
    expect(nationalIncomeTax(0)).toBe(0);
  });
});

describe('residentTax', () => {
  it('applies flat 10% rate', () => {
    // 3,048,000 * 0.10 = 304,800
    expect(residentTax(3_048_000)).toBe(304_800);
  });

  it('returns 0 for 0 taxable', () => {
    expect(residentTax(0)).toBe(0);
  });
});

describe('takeHomePay', () => {
  it('subtracts SI total, national tax, and resident tax from gross', () => {
    // 6,000,000 - 882,000 - 202,300 - 304,800 = 4,610,900
    expect(takeHomePay(6_000_000, 882_000, 202_300, 304_800)).toBe(4_610_900);
  });
});

describe('computeIncomeTax', () => {
  it('produces correct full breakdown for ¥6,000,000, single, 0 dependents', () => {
    const r = computeIncomeTax(6_000_000, 'single', 0);
    expect(r.si.health).toBe(297_000);
    expect(r.si.pension).toBe(549_000);
    expect(r.si.employment).toBe(36_000);
    expect(r.si.total).toBe(882_000);
    expect(r.eid).toBe(1_640_000);
    expect(r.empIncome).toBe(4_360_000);
    expect(r.natBasic).toBe(480_000);
    expect(r.resBasic).toBe(430_000);
    expect(r.spousal).toEqual({ national: 0, resident: 0 });
    expect(r.dependent).toEqual({ national: 0, resident: 0 });
    expect(r.natTaxable).toBe(2_998_000);
    expect(r.resTaxable).toBe(3_048_000);
    expect(r.natTax).toBe(202_300);
    expect(r.resTax).toBe(304_800);
    expect(r.takeHome).toBe(4_610_900);
  });

  it('applies spousal deduction when married', () => {
    const r = computeIncomeTax(6_000_000, 'spouse', 0);
    // national: 2,998,000 - 380,000 = 2,618,000
    // resident: 3,048,000 - 330,000 = 2,718,000
    expect(r.natTaxable).toBe(2_618_000);
    expect(r.resTaxable).toBe(2_718_000);
  });

  it('applies dependent deduction for 1 dependent', () => {
    const r = computeIncomeTax(6_000_000, 'single', 1);
    // national: 2,998,000 - 380,000 = 2,618,000
    // resident: 3,048,000 - 330,000 = 2,718,000
    expect(r.natTaxable).toBe(2_618_000);
    expect(r.resTaxable).toBe(2_718_000);
  });
});

describe('furusatoCap', () => {
  const income6M = computeIncomeTax(6_000_000, 'single', 0);

  it('computes cap for ¥6M single income (natTaxable=2,998,000 → 10% bracket)', () => {
    // resTax=304,800; marginalRate=0.10
    // 304800 * 0.20 / (0.90 - 0.10 * 1.021) + 2000 = 60960 / 0.7979 + 2000 ≈ 78401
    expect(furusatoCap(income6M)).toBe(78_401);
  });

  it('returns a whole yen integer', () => {
    expect(Number.isInteger(furusatoCap(income6M))).toBe(true);
  });

  it('returns a value greater than 2000 for positive resident tax', () => {
    expect(furusatoCap(income6M)).toBeGreaterThan(2000);
  });
});

describe('furusatoBreakdown', () => {
  const income6M = computeIncomeTax(6_000_000, 'single', 0);
  const cap = furusatoCap(income6M); // 78_401

  it('within cap: donation=50,000 produces correct breakdown', () => {
    const r = furusatoBreakdown(50_000, cap, income6M);
    expect(r.withinCap).toBe(true);
    expect(r.incomeTaxReduction).toBe(4_901);
    expect(r.residentTaxReduction).toBe(43_099);
    expect(r.netCost).toBe(2_000);
    expect(r.giftReturnValue).toBe(15_000);
    expect(r.effectiveSaving).toBe(13_000);
  });

  it('over cap: donation=100,000 produces correct breakdown', () => {
    const r = furusatoBreakdown(100_000, cap, income6M);
    expect(r.withinCap).toBe(false);
    // (78401 - 2000) * 0.10 * 1.021 = 76401 * 0.1021 = 7800.54 → 7801
    expect(r.incomeTaxReduction).toBe(7_801);
    expect(r.residentTaxReduction).toBe(68_600);
    expect(r.netCost).toBe(23_599);
    expect(r.giftReturnValue).toBe(30_000);
    expect(r.effectiveSaving).toBe(6_401);
  });

  it('donation exactly at cap is within cap', () => {
    const r = furusatoBreakdown(cap, cap, income6M);
    expect(r.withinCap).toBe(true);
    expect(r.netCost).toBe(2_000);
  });

  it('zero donation: all fields are zero (no furusato participation)', () => {
    const r = furusatoBreakdown(0, cap, income6M);
    expect(r.withinCap).toBe(true);
    expect(r.incomeTaxReduction).toBe(0);
    expect(r.residentTaxReduction).toBe(0);
    expect(r.netCost).toBe(0);
    expect(r.giftReturnValue).toBe(0);
    expect(r.effectiveSaving).toBe(0);
  });
});

describe('TAXABLE_GAINS_TAX', () => {
  it('equals 0.20315', () => {
    expect(TAXABLE_GAINS_TAX).toBe(0.20315);
  });
});

describe('quotaUsageThisYear', () => {
  it('computes annual as monthly × 12', () => {
    expect(quotaUsageThisYear(50_000).annual).toBe(600_000);
  });

  it('limit is always 3,600,000', () => {
    expect(quotaUsageThisYear(100_000).limit).toBe(3_600_000);
  });

  it('pct is annual / limit when under limit', () => {
    const r = quotaUsageThisYear(150_000);
    // 1,800,000 / 3,600,000 = 0.5
    expect(r.pct).toBe(0.5);
    expect(r.overLimit).toBe(false);
  });

  it('pct is clamped at 1.0 and overLimit is true when over limit', () => {
    const r = quotaUsageThisYear(300_001);
    expect(r.pct).toBe(1);
    expect(r.overLimit).toBe(true);
  });

  it('overLimit is false when exactly at limit', () => {
    const r = quotaUsageThisYear(300_000);
    expect(r.annual).toBe(3_600_000);
    expect(r.pct).toBe(1);
    expect(r.overLimit).toBe(false);
  });

  it('returns zero pct for zero monthly', () => {
    const r = quotaUsageThisYear(0);
    expect(r.annual).toBe(0);
    expect(r.pct).toBe(0);
    expect(r.overLimit).toBe(false);
  });
});

describe('NISA_LIFETIME_LIMIT', () => {
  it('equals 18,000,000', () => {
    expect(NISA_LIFETIME_LIMIT).toBe(18_000_000);
  });
});

describe('simulateNisa', () => {
  it('returns array of length equal to years', () => {
    expect(simulateNisa(50_000, 5, 10).length).toBe(10);
    expect(simulateNisa(50_000, 5, 1).length).toBe(1);
  });

  it('each element has required shape', () => {
    const r = simulateNisa(10_000, 0, 1);
    expect(r[0]).toHaveProperty('year', 1);
    expect(r[0]).toHaveProperty('nisaBalance');
    expect(r[0]).toHaveProperty('totalContributed');
    expect(r[0]).toHaveProperty('nisaGains');
    expect(r[0]).toHaveProperty('capReached');
  });

  it('year field is 1-indexed', () => {
    const r = simulateNisa(50_000, 5, 3);
    expect(r[0].year).toBe(1);
    expect(r[1].year).toBe(2);
    expect(r[2].year).toBe(3);
  });

  it('at 0% return: nisaBalance = monthly × 12 × year, gains = 0 when under cap', () => {
    const r = simulateNisa(10_000, 0, 2);
    expect(r[0].nisaBalance).toBe(120_000);
    expect(r[0].nisaGains).toBe(0);
    expect(r[1].nisaBalance).toBe(240_000);
    expect(r[1].nisaGains).toBe(0);
  });

  it('totalContributed = monthly × 12 × year when under lifetime cap', () => {
    const r = simulateNisa(50_000, 5, 3);
    expect(r[0].totalContributed).toBe(600_000);
    expect(r[1].totalContributed).toBe(1_200_000);
    expect(r[2].totalContributed).toBe(1_800_000);
  });

  it('at 12% annual return: year-1 nisaBalance = 128,093 and nisaGains = 8,093', () => {
    // monthly rate = 1%; FV annuity-due = 10000 × 1.01 × ((1.01^12 - 1) / 0.01) = 128,093.28
    const r = simulateNisa(10_000, 12, 1);
    expect(r[0].nisaBalance).toBe(128_093);
    expect(r[0].nisaGains).toBe(8_093);
  });

  it('nisaGains = nisaBalance - totalContributed when under cap', () => {
    const r = simulateNisa(10_000, 12, 1);
    expect(r[0].nisaGains).toBe(r[0].nisaBalance - r[0].totalContributed);
  });

  it('balance grows year over year with positive return', () => {
    const r = simulateNisa(50_000, 5, 45);
    for (let i = 1; i < r.length; i++) {
      expect(r[i].nisaBalance).toBeGreaterThan(r[i - 1].nisaBalance);
    }
  });

  it('contributions stop at ¥18M lifetime cap; balance keeps compounding after', () => {
    // 300k/month fills cap in exactly 60 months (5 years)
    const r = simulateNisa(300_000, 0, 7);
    // At 0% return: contributions stop at 18M, balance stays flat
    expect(r[4].totalContributed).toBe(18_000_000);
    expect(r[4].capReached).toBe(true);
    expect(r[5].totalContributed).toBe(18_000_000); // no more contributions
    expect(r[5].nisaBalance).toBe(18_000_000);       // flat at 0% return
  });

  it('capReached is false before cap and true after', () => {
    // 300k/month: cap hit at end of year 5
    const r = simulateNisa(300_000, 5, 7);
    expect(r[3].capReached).toBe(false); // year 4: 14.4M contributed
    expect(r[4].capReached).toBe(true);  // year 5: 18M contributed
    expect(r[5].capReached).toBe(true);  // year 6: still capped
  });

  it('balance continues growing with positive return after cap is reached', () => {
    const r = simulateNisa(300_000, 5, 10);
    // Year 5: cap hit; year 6-10: balance grows from compounding only
    for (let i = 5; i < r.length; i++) {
      expect(r[i].nisaBalance).toBeGreaterThan(r[i - 1].nisaBalance);
      expect(r[i].totalContributed).toBe(18_000_000); // no new contributions
    }
  });
});
