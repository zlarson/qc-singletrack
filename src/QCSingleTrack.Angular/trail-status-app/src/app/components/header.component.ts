import { Component, ChangeDetectionStrategy, HostListener, OnDestroy, inject } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { RegionalWeatherService } from '../services/regional-weather.service';
import { HolidayLightsComponent, holidayLightsSeason } from './holiday-lights.component';

@Component({
  selector: 'app-header',
  imports: [RouterModule, HolidayLightsComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <header
      class="sticky top-0 z-30 border-b pt-[env(safe-area-inset-top)] transition-[background-color,border-color,backdrop-filter] duration-300"
      [class]="scrolled ? 'border-line bg-ink/85 backdrop-blur-md' : 'border-transparent bg-ink/40'">
      <nav class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
        <div class="flex min-w-0 items-center gap-4 sm:gap-6">
          <a routerLink="/" class="flex shrink-0 items-center" aria-label="QC Bike Trails home">
            <img src="assets/logo-horizontal-white.png" alt="QC Bike Trails" class="h-6 sm:h-7">
          </a>
          <div class="flex items-center gap-3.5 text-sm sm:gap-5">
            <a routerLink="/" class="border-b-2 py-1 transition-colors"
               [class]="onEvents() ? 'border-transparent text-dim hover:text-paper' : 'border-brand text-paper'"
               [attr.aria-current]="onEvents() ? null : 'page'">Trails</a>
            <a routerLink="/events" class="border-b-2 py-1 transition-colors"
               [class]="onEvents() ? 'border-brand text-paper' : 'border-transparent text-dim hover:text-paper'"
               [attr.aria-current]="onEvents() ? 'page' : null">Events</a>
          </div>
        </div>
        @if (sunsetLabel) {
          <span class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-card/90 px-2.5 py-1 text-xs sm:px-3">
            <i class="fa-solid fa-sun text-status-caution"></i>{{ sunsetLabel }}
          </span>
        }
      </nav>
      @if (holidayLights) {
        <app-holiday-lights />
      }
    </header>
  `
})
export class HeaderComponent implements OnDestroy {
  private readonly regionalWeather = inject(RegionalWeatherService);
  private readonly router = inject(Router);

  /** Which nav link is current: the events pages, or the trail list and its details. */
  readonly onEvents = toSignal(
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      map(() => this.router.url.startsWith('/events'))
    ),
    // Read the address bar up front so a deep link to an event doesn't flash the Trails tab first.
    { initialValue: window.location.pathname.startsWith('/events') }
  );
  private now = new Date();
  readonly holidayLights = holidayLightsSeason(this.now);
  private readonly clockTimer = setInterval(() => (this.now = new Date()), 60_000);

  /** The bar stays see-through over the top of the page and turns solid once content scrolls under it. */
  scrolled = false;

  @HostListener('window:scroll')
  onScroll(): void {
    const scrolled = window.scrollY > 8;
    if (scrolled !== this.scrolled) this.scrolled = scrolled;
  }

  get sunsetLabel(): string | null {
    return this.regionalWeather.sunsetLabel(this.now);
  }

  ngOnDestroy(): void {
    clearInterval(this.clockTimer);
  }
}
