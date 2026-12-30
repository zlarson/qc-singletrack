import { byStatusThenName, countsAsOpen, openCountClass } from './trail-status';
import { TrailDto, TrailStatus } from './trail-dto.model';

const trail = (currentStatus: TrailStatus | null) => ({ trailName: 'Test', currentStatus }) as TrailDto;

describe('countsAsOpen', () => {
  it('counts open, freeze/thaw and unmonitored trails', () => {
    expect(countsAsOpen(trail('Open'))).toBe(true);
    expect(countsAsOpen(trail('Freeze/Thaw'))).toBe(true);
    expect(countsAsOpen(trail(null))).toBe(true);
  });

  it('leaves out caution and closed trails', () => {
    expect(countsAsOpen(trail('Caution'))).toBe(false);
    expect(countsAsOpen(trail('Closed'))).toBe(false);
  });
});

describe('openCountClass', () => {
  it('is green when every open trail is open', () => {
    expect(openCountClass([trail('Open'), trail(null), trail('Closed')])).toBe('text-status-open');
  });

  it('is a gradient when freeze/thaw trails are included', () => {
    expect(openCountClass([trail('Open'), trail('Freeze/Thaw')])).toContain('bg-linear-to-br');
  });

  it('is green when nothing is open', () => {
    expect(openCountClass([trail('Closed')])).toBe('text-status-open');
  });
});

describe('byStatusThenName', () => {
  it('lists open, then freeze/thaw, then caution, then closed', () => {
    const sorted = [trail('Closed'), trail('Caution'), trail('Freeze/Thaw'), trail('Open')].sort(byStatusThenName);
    expect(sorted.map(t => t.currentStatus)).toEqual(['Open', 'Freeze/Thaw', 'Caution', 'Closed']);
  });
});
