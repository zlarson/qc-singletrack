import { describe, expect, it } from 'vitest';
import { countdown, isPast, isStillListed } from './event.service';
import { RaceEvent } from '../models/race-event.model';

const race: RaceEvent = { id: 'fondo', title: 'Fondo', date: '2027-01-30T11:00' };
const at = (iso: string) => new Date(iso);

describe('event dates', () => {
  it('counts down to race day', () => {
    expect(countdown(race, at('2027-01-29T20:00'))).toBe('Tomorrow');
    expect(countdown(race, at('2027-01-30T23:00'))).toBe('Today');
  });

  it('is past only once race day is over', () => {
    expect(isPast(race, at('2027-01-30T23:59'))).toBe(false);
    expect(isPast(race, at('2027-01-31T00:01'))).toBe(true);
  });

  it('stays listed through the end of the year it ran, then drops off', () => {
    expect(isStillListed(race, at('2027-01-31T12:00'))).toBe(true);
    expect(isStillListed(race, at('2027-12-31T23:59'))).toBe(true);
    expect(isStillListed(race, at('2028-01-01T00:01'))).toBe(false);
  });

  it('keeps next year\'s races listed', () => {
    expect(isStillListed(race, at('2026-12-15T12:00'))).toBe(true);
  });
});
