import { Component, ChangeDetectionStrategy, OnInit, OnDestroy, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { EventService, countdown, eventStart, isPast, posterUrl, startTimeLabel } from '../services/event.service';
import { TrailDirectoryService } from '../services/trail-directory.service';
import { RaceEvent } from '../models/race-event.model';
import { statusDotClass } from '../models/trail-status';

@Component({
  selector: 'app-event-list',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div class="mx-auto max-w-6xl px-3 pb-[calc(env(safe-area-inset-bottom)+2rem)] lg:px-4">
      <div class="px-1 pt-4 pb-5">
        <h1 class="font-display text-3xl font-light uppercase tracking-[0.06em]">Events</h1>
        @if (events) {
          <p class="mt-1 text-sm text-dim">
            @if (upcoming.length) {
              {{ upcoming.length }} upcoming {{ upcoming.length === 1 ? 'race' : 'races' }} in the Quad Cities
            } @else {
              No races on the calendar yet. Check back soon.
            }
          </p>
        }
      </div>

      @if (failed) {
        <div class="rounded-2xl border border-status-closed/40 bg-card/90 p-4">
          <p class="text-sm">Couldn't load events. Check your connection and try again.</p>
          <button type="button" (click)="retry()" class="mt-3 rounded-xl border border-line px-4 py-2 text-sm hover:bg-line">Try again</button>
        </div>
      } @else if (!events) {
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          @for (i of [1, 2]; track i) {
            <div class="aspect-[4/5] animate-pulse rounded-3xl bg-card/90"></div>
          }
        </div>
      }

      @if (upcoming.length) {
        <ul class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          @for (event of upcoming; track event.id; let first = $first) {
            <li class="flex">
              <a [routerLink]="['/events', event.id]"
                 class="group flex w-full flex-col overflow-hidden rounded-3xl bg-card/90 ring-paper/15 transition hover:ring-1 active:scale-[0.99]">
                <!-- Phones show each poster at its own shape. In the grid every poster gets the same frame so the
                     stubs line up; the image fits inside it and a blurred copy fills the gaps. -->
                <div class="relative overflow-hidden bg-line/40 sm:aspect-[4/3]">
                  @if (poster(event); as src) {
                    <img [src]="src" alt="" class="absolute inset-0 hidden size-full scale-110 object-cover opacity-40 blur-2xl sm:block">
                    <img [src]="src" [alt]="event.title + ' poster'" loading="lazy" class="relative block w-full sm:size-full sm:object-contain">
                  }
                </div>
                <!-- Ticket stub -->
                <div class="flex flex-1 items-center gap-3.5 border-t border-dashed border-paper/15 px-4 py-3">
                  <div class="w-11 shrink-0 border-r border-line pr-3 text-center leading-none">
                    <div class="text-[11px] font-medium uppercase tracking-wider text-brand">{{ month(event) }}</div>
                    <div class="mt-1 text-2xl font-medium">{{ day(event) }}</div>
                  </div>
                  <div class="min-w-0 flex-1">
                    @if (first) {
                      <div class="text-[11px] font-medium uppercase tracking-[0.12em] text-brand">Next up</div>
                    }
                    <div class="pt-0.5 font-display text-sm leading-snug uppercase tracking-[0.05em]">{{ event.title }}</div>
                    <div class="flex items-center gap-1.5 truncate text-xs text-dim">
                      @if (trailFor(event); as trail) {
                        <span class="size-2 shrink-0 rounded-full" [class]="statusDotClass(trail)"></span>
                        <span class="truncate">{{ trail.trailName }}</span>
                        <span>·</span>
                      }
                      <span class="whitespace-nowrap" [class.text-brand]="countdown(event)">{{ when(event) }}</span>
                    </div>
                  </div>
                  <i class="fa-solid fa-chevron-right text-xs text-dim transition group-hover:translate-x-0.5"></i>
                </div>
              </a>
            </li>
          }
        </ul>
      }

      @if (past.length) {
        <h2 class="mt-10 mb-3 px-1 text-xs font-medium uppercase tracking-[0.12em] text-dim">{{ now.getFullYear() }} past races</h2>
        <ul class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          @for (event of past; track event.id) {
            <li>
              <a [routerLink]="['/events', event.id]"
                 class="flex items-center gap-3 rounded-2xl bg-card/60 p-2 pr-4 opacity-70 transition hover:bg-card hover:opacity-100">
                @if (poster(event); as src) {
                  <img [src]="src" alt="" loading="lazy" class="h-14 w-11 shrink-0 rounded-lg object-cover">
                }
                <div class="min-w-0 flex-1">
                  <div class="truncate font-display text-xs uppercase tracking-[0.05em]">{{ event.title }}</div>
                  <div class="text-xs text-dim">{{ fullDate(event) }}</div>
                </div>
              </a>
            </li>
          }
        </ul>
      }
    </div>
  `
})
export class EventListComponent implements OnInit, OnDestroy {
  private readonly eventService = inject(EventService);
  private readonly trailDirectory = inject(TrailDirectoryService);
  private readonly title = inject(Title);
  private readonly defaultTitle = this.title.getTitle();

  readonly now = new Date();
  readonly poster = posterUrl;
  readonly countdown = (event: RaceEvent) => countdown(event, this.now);
  readonly statusDotClass = statusDotClass;

  ngOnInit(): void {
    this.title.setTitle('Events | QCBikeTrails');
    this.eventService.load();
    this.trailDirectory.load();
  }

  ngOnDestroy(): void {
    this.title.setTitle(this.defaultTitle);
  }

  retry(): void {
    this.eventService.load();
  }

  get events(): RaceEvent[] | null {
    return this.eventService.events();
  }

  get failed(): boolean {
    return this.eventService.failed();
  }

  get upcoming(): RaceEvent[] {
    return (this.events ?? []).filter(e => !isPast(e, this.now));
  }

  get past(): RaceEvent[] {
    return (this.events ?? []).filter(e => isPast(e, this.now)).reverse();
  }

  trailFor(event: RaceEvent) {
    return this.trailDirectory.find(event.trailId);
  }

  month(event: RaceEvent): string {
    return eventStart(event).toLocaleDateString('en-US', { month: 'short' });
  }

  day(event: RaceEvent): number {
    return eventStart(event).getDate();
  }

  /** "in 23 days", or the weekday and start time when it's further out. */
  when(event: RaceEvent): string {
    const soon = countdown(event, this.now);
    if (soon) return soon;
    const weekday = eventStart(event).toLocaleDateString('en-US', { weekday: 'short' });
    const time = startTimeLabel(event);
    return time ? `${weekday} ${time}` : weekday;
  }

  fullDate(event: RaceEvent): string {
    return eventStart(event).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
}
