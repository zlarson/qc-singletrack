import { describe, expect, it } from 'vitest';
import { holidayLightsSeason } from './holiday-lights.component';

describe('holidayLightsSeason', () => {
  it('is up from December 1 through January 6', () => {
    expect(holidayLightsSeason(new Date('2026-11-30T23:59'))).toBe(false);
    expect(holidayLightsSeason(new Date('2026-12-01T00:01'))).toBe(true);
    expect(holidayLightsSeason(new Date('2027-01-06T23:59'))).toBe(true);
    expect(holidayLightsSeason(new Date('2027-01-07T00:01'))).toBe(false);
  });
});
