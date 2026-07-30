import { describe, it, expect } from 'vitest';
import {
  socialInsurance,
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
