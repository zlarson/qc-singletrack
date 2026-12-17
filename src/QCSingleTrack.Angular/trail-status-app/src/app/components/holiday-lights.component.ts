import { Component, ChangeDetectionStrategy } from '@angular/core';

/** Classic C9-style bulb colors, cycled along the strand. */
const COLORS = ['#ff4a4a', '#ffc53d', '#3ddc6a', '#4aa8ff', '#ff6bd6', '#ff8a3d'];

/** Enough 56px swags to span a wide desktop screen; the rest is clipped. */
const SWAGS = 56;

/** Lights are up from December 1 through January 6, so they never need taking down by hand. */
export function holidayLightsSeason(now = new Date()): boolean {
  const month = now.getMonth();
  return month === 11 || (month === 0 && now.getDate() <= 6);
}

/**
 * Holiday lights hanging just under the header: a sagging wire with one twinkling bulb per swag. Purely
 * decorative: hidden from screen readers, ignores clicks, and holds still for people who prefer reduced motion.
 */
@Component({
  selector: 'app-holiday-lights',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { 'aria-hidden': 'true', class: 'pointer-events-none absolute inset-x-0 top-full block h-10 overflow-hidden' },
  template: `
    <div class="flex">
      @for (bulb of bulbs; track $index) {
        <div class="relative h-10 w-14 shrink-0">
          <svg class="absolute inset-x-0 top-0 h-3 w-14 overflow-visible" viewBox="0 0 56 12" fill="none">
            <path d="M0 1 Q28 15 56 1" stroke="#000" stroke-width="1.8" />
          </svg>
          <span class="absolute top-[7px] left-1/2 -ml-[4px] h-[7px] w-[8px] rounded-[1px] bg-black"></span>
          <span class="bulb absolute top-[13px] left-1/2 -ml-[6px] h-[18px] w-[12px]"
                [style.background-color]="bulb.color"
                [style.--glow]="bulb.color"
                [style.animation-duration.s]="bulb.duration"
                [style.animation-delay.s]="bulb.delay"></span>
        </div>
      }
    </div>
  `,
  styles: `
    .bulb {
      border-radius: 50% 50% 50% 50% / 40% 40% 60% 60%;
      box-shadow: 0 0 5px 1px var(--glow), 0 0 14px 4px color-mix(in srgb, var(--glow) 45%, transparent);
      animation-name: twinkle;
      animation-iteration-count: infinite;
      animation-timing-function: ease-in-out;
      will-change: opacity;
    }
    @keyframes twinkle {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }
    @media (prefers-reduced-motion: reduce) {
      .bulb { animation: none; }
    }
  `
})
export class HolidayLightsComponent {
  // Fixed pseudo-random timings so neighbors twinkle out of step without any per-load randomness.
  readonly bulbs = Array.from({ length: SWAGS }, (_, i) => ({
    color: COLORS[i % COLORS.length],
    duration: 1.6 + ((i * 7) % 11) / 5,
    delay: -((i * 13) % 17) / 5
  }));
}
