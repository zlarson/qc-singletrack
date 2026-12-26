import { Component, ChangeDetectionStrategy, DestroyRef, OnInit, OnDestroy, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { EventService, countdown, eventStart, hasStartTime, isPast, posterUrl, startTimeLabel } from '../services/event.service';
import { TrailDirectoryService } from '../services/trail-directory.service';
import { RaceEvent } from '../models/race-event.model';
import { TrailDto } from '../models/trail-dto.model';
import { statusDetail, statusDotClass } from '../models/trail-status';

@Component({
  selector: 'app-event-detail',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div class="mx-auto max-w-6xl px-3 pt-6 pb-[calc(env(safe-area-inset-bottom)+2rem)] lg:px-4">
      <a routerLink="/events" class="inline-flex items-center gap-2 px-1 py-3 text-sm text-dim hover:text-paper">
        <i class="fa-solid fa-arrow-left text-xs"></i> All events
      </a>

      @if (event; as event) {
        <article class="lg:grid lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start lg:gap-10">
          @if (poster(event); as src) {
            <!-- On phones the poster is capped so the date and Register button show without scrolling;
                 a blurred copy fills the sides. Tapping opens the full-size image. -->
            <a [href]="src" target="_blank" rel="noopener" class="relative block overflow-hidden rounded-3xl border-[5px] border-white bg-white lg:sticky lg:top-20 lg:border-[7px]"
               aria-label="Open the full-size poster">
              <img [src]="src" alt="" class="absolute inset-0 size-full scale-110 object-cover opacity-40 blur-2xl lg:hidden">
              <img [src]="src" [alt]="event.title + ' poster'" class="relative mx-auto block max-h-[55vh] w-auto max-w-full lg:max-h-none lg:w-full">
            </a>
          }

          <div class="mt-5 px-1 lg:mt-0">
            @if (countdownLabel) {
              <p class="text-xs font-medium uppercase tracking-[0.12em] text-brand">{{ countdownLabel }}</p>
            } @else if (past) {
              <p class="text-xs font-medium uppercase tracking-[0.12em] text-dim">Past race</p>
            }
            <h1 class="mt-1 font-display text-3xl font-light uppercase leading-tight tracking-[0.06em] lg:text-4xl">{{ event.title }}</h1>

            <p class="mt-3 flex items-center gap-2 text-sm">
              <i class="fa-regular fa-calendar w-4 text-center text-dim"></i>
              {{ dateLabel }}
            </p>

            @if (trail; as trail) {
              <a [routerLink]="['/trails', trail.trailId]"
                 class="mt-4 flex items-center gap-3.5 rounded-2xl bg-card/90 px-4 py-3 transition hover:bg-card">
                <span class="size-3 shrink-0 rounded-full" [class]="statusDotClass(trail)"></span>
                <span class="min-w-0 flex-1">
                  <span class="block pt-0.5 font-display text-sm leading-snug uppercase tracking-[0.05em]">{{ trail.trailName }}</span>
                  <span class="block truncate text-xs text-dim">{{ statusDetail(trail) }}</span>
                </span>
                <i class="fa-solid fa-chevron-right text-xs text-dim"></i>
              </a>
            }

            <div class="mt-4 flex gap-2">
              @if (event.registerUrl && !past) {
                <a [href]="event.registerUrl" target="_blank" rel="noopener"
                   class="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand py-2.5 text-sm font-medium text-ink hover:brightness-110">
                  <i class="fa-solid fa-ticket"></i> Register
                </a>
              }
              @if (!past) {
                <button type="button" (click)="addToCalendar(event)"
                        class="flex flex-1 items-center justify-center gap-2 rounded-xl border border-line py-2.5 text-sm hover:bg-line">
                  <i class="fa-regular fa-calendar-plus"></i> Calendar
                </button>
              }
              <button type="button" (click)="share(event)"
                      class="flex flex-1 items-center justify-center gap-2 rounded-xl border border-line py-2.5 text-sm hover:bg-line">
                @if (linkCopied) {
                  <i class="fa-solid fa-check text-brand"></i> Link copied
                } @else {
                  <i class="fa-solid fa-share-nodes"></i> Share
                }
              </button>
            </div>

            @if (paragraphs.length) {
              <div class="mt-6 space-y-3 text-sm leading-relaxed text-paper/85">
                @for (p of paragraphs; track $index) {
                  <p class="whitespace-pre-line">{{ p }}</p>
                }
              </div>
            }
          </div>
        </article>
      } @else if (notFound) {
        <div class="mt-4 rounded-2xl bg-card/90 p-5">
          <p class="text-sm">That event isn't on the calendar anymore.</p>
          <a routerLink="/events" class="mt-3 inline-block rounded-xl border border-line px-4 py-2 text-sm hover:bg-line">See all events</a>
        </div>
      } @else if (failed) {
        <div class="mt-4 rounded-2xl border border-status-closed/40 bg-card/90 p-4">
          <p class="text-sm">Couldn't load this event. Check your connection and try again.</p>
          <button type="button" (click)="retry()" class="mt-3 rounded-xl border border-line px-4 py-2 text-sm hover:bg-line">Try again</button>
        </div>
      } @else {
        <div class="aspect-[4/5] max-w-md animate-pulse rounded-3xl bg-card/90"></div>
      }
    </div>
  `
})
export class EventDetailComponent implements OnInit, OnDestroy {
  private readonly eventService = inject(EventService);
  private readonly trailDirectory = inject(TrailDirectoryService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly title = inject(Title);
  private readonly defaultTitle = this.title.getTitle();

  private eventId: string | null = null;
  private titledFor: RaceEvent | null = null;
  readonly now = new Date();
  readonly poster = posterUrl;
  readonly statusDotClass = statusDotClass;
  readonly statusDetail = statusDetail;
  linkCopied = false;

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      this.eventId = params.get('id');
      window.scrollTo(0, 0);
    });
    this.eventService.load();
    this.trailDirectory.load();
  }

  ngOnDestroy(): void {
    this.title.setTitle(this.defaultTitle);
  }

  retry(): void {
    this.eventService.load();
  }

  get event(): RaceEvent | null {
    const event = this.eventService.events()?.find(e => e.id === this.eventId) ?? null;
    if (event && event !== this.titledFor) {
      this.titledFor = event;
      this.title.setTitle(`${event.title} | QCBikeTrails`);
    }
    return event;
  }

  get notFound(): boolean {
    return this.eventService.events() !== null && !this.event;
  }

  get failed(): boolean {
    return this.eventService.failed();
  }

  get trail(): TrailDto | null {
    return this.trailDirectory.find(this.event?.trailId);
  }

  get past(): boolean {
    return !!this.event && isPast(this.event, this.now);
  }

  get countdownLabel(): string | null {
    return this.event ? countdown(this.event, this.now) : null;
  }

  get dateLabel(): string {
    if (!this.event) return '';
    const date = eventStart(this.event).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    const time = startTimeLabel(this.event);
    return time ? `${date} · ${time}` : date;
  }

  get paragraphs(): string[] {
    return (this.event?.description ?? '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  }

  /** Downloads an all-day .ics entry; phones hand it straight to the calendar app. */
  addToCalendar(event: RaceEvent): void {
    const start = eventStart(event);
    const next = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
    const ymd = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const escape = (s: string) => s.replace(/[\\,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
    const url = `${window.location.origin}/events/${event.id}`;
    const time = hasStartTime(event) ? `Starts ${startTimeLabel(event)}. ` : '';
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//QC Bike Trails//Events//EN',
      'BEGIN:VEVENT',
      `UID:${event.id}@qcbiketrails.com`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`,
      `DTSTART;VALUE=DATE:${ymd(start)}`,
      `DTEND;VALUE=DATE:${ymd(next)}`,
      `SUMMARY:${escape(event.title)}`,
      ...(this.trail ? [`LOCATION:${escape(this.trail.trailName)}`] : []),
      `DESCRIPTION:${escape(time + url)}`,
      `URL:${url}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ];
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${event.id}.ics`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  async share(event: RaceEvent): Promise<void> {
    const url = `${window.location.origin}/events/${event.id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: event.title, text: `${event.title} on QC Bike Trails`, url });
      } catch {
        // The user dismissed the share sheet.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      this.linkCopied = true;
      setTimeout(() => (this.linkCopied = false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  }
}
