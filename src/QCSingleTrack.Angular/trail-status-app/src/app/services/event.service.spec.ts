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

  it('stays listed for two days after race day, then drops off', () => {
    expect(isStillListed(race, at('2027-01-31T12:00'))).toBe(true);
    expect(isStillListed(race, at('2027-02-01T23:59'))).toBe(true);
    expect(isStillListed(race, at('2027-02-02T00:01'))).toBe(false);
  });
});
