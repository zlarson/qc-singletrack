import { Component, ChangeDetectionStrategy } from '@angular/core';

/** Deterministic PRNG so the flakes are laid out the same on every load. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FLAKES = 110;

/**
 * Gently falling snow over the page, under the header and the trail details sheet. Each flake falls on its outer
 * element and sways side to side on its inner one, so the two motions combine. Purely decorative: hidden from
 * screen readers, ignores clicks, and not shown at all to people who prefer reduced motion.
 * Ported from the zlarsondotcom site.
 */
@Component({
  selector: 'app-snow',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { 'aria-hidden': 'true', class: 'pointer-events-none fixed inset-0 z-[15] block overflow-hidden' },
  template: `
    @for (f of flakes; track $index) {
      <div
        class="fall absolute -top-3"
        [style.left.%]="f.left"
        [style.animation-duration.s]="f.fall"
        [style.animation-delay.s]="f.delay">
        <div
          class="sway rounded-full bg-white"
          [style.width.px]="f.size"
          [style.height.px]="f.size"
          [style.opacity]="f.opacity"
          [style.--sway.px]="f.sway"
          [style.animation-duration.s]="f.swayDuration"></div>
      </div>
    }
  `,
  styles: `
    .fall {
      animation-name: fall;
      animation-timing-function: linear;
      animation-iteration-count: infinite;
      will-change: transform;
    }
    .sway {
      animation-name: sway;
      animation-timing-function: ease-in-out;
      animation-iteration-count: infinite;
      animation-direction: alternate;
      box-shadow: 0 0 4px rgb(255 255 255 / 0.6);
    }
    @keyframes fall {
      from { transform: translateY(0); }
      to { transform: translateY(105vh); }
    }
    @keyframes sway {
      from { transform: translateX(calc(var(--sway) * -1)); }
      to { transform: translateX(var(--sway)); }
    }
    @media (prefers-reduced-motion: reduce) {
      :host { display: none; }
    }
  `
})
export class SnowComponent {
  readonly flakes = (() => {
    const rand = mulberry32(1225);
    return Array.from({ length: FLAKES }, () => {
      const size = 2 + rand() * 4;
      const fall = 10 + rand() * 14;
      return {
        left: rand() * 100,
        size,
        // Smaller flakes read as farther away: dimmer.
        opacity: 0.35 + (size / 6) * 0.5,
        fall,
        delay: -rand() * fall,
        sway: 10 + rand() * 25,
        swayDuration: 2.5 + rand() * 3
      };
    });
  })();
}
