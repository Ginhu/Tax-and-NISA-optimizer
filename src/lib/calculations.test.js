import { describe, it, expect } from 'vitest';
import {
  socialInsurance,
  employmentIncomeDeduction,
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
