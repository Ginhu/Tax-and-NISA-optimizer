import { describe, it, expect } from 'vitest';
import { fmtYen, fmtYenSigned } from './format';

describe('fmtYen', () => {
  it('formats a round number with yen sign and commas', () => {
    expect(fmtYen(6000000)).toBe('¥6,000,000');
  });
  it('rounds decimals before formatting', () => {
    expect(fmtYen(1000.7)).toBe('¥1,001');
    expect(fmtYen(1000.4)).toBe('¥1,000');
  });
  it('formats zero', () => {
    expect(fmtYen(0)).toBe('¥0');
  });
  it('formats small numbers', () => {
    expect(fmtYen(500)).toBe('¥500');
  });
});

describe('fmtYenSigned', () => {
  it('prefixes positive values with +', () => {
    expect(fmtYenSigned(50000)).toBe('+¥50,000');
  });
  it('prefixes negative values with Unicode minus −', () => {
    expect(fmtYenSigned(-30000)).toBe('−¥30,000');
  });
  it('treats zero as positive', () => {
    expect(fmtYenSigned(0)).toBe('+¥0');
  });
});
