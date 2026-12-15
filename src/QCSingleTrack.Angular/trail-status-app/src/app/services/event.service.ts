import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RaceEvent } from '../models/race-event.model';

/**
 * Events ship with the site as a static file (src/assets/events/events.json), so they load instantly
 * from the CDN instead of waiting on the API to wake up. Adding an event is a commit to main.
 */
@Injectable({
  providedIn: 'root'
})
export class EventService {
  private readonly http = inject(HttpClient);
  private requested = false;

  readonly events = signal<RaceEvent[] | null>(null);
  readonly failed = signal(false);

  /** Loads the event list once; repeat calls are ignored unless the last one failed. */
  load(): void {
    if (this.requested) return;
    this.requested = true;
    this.failed.set(false);
    this.http.get<RaceEvent[]>('assets/events/events.json').subscribe({
      next: events => {
        const now = new Date();
        this.events.set(
          (events ?? [])
            .filter(e => isStillListed(e, now))
            .sort((a, b) => a.date.localeCompare(b.date))
        );
      },
      error: err => {
        this.requested = false;
        this.failed.set(true);
        console.error('Error loading events:', err);
      }
    });
  }
}

/** The event's start as a local Date (midnight when no time is given). */
export function eventStart(event: RaceEvent): Date {
  const [datePart, timePart] = event.date.split('T');
  const [y, m, d] = datePart.split('-').map(Number);
  const [hh, mm] = (timePart ?? '00:00').split(':').map(Number);
  return new Date(y, m - 1, d, hh || 0, mm || 0);
}

export function hasStartTime(event: RaceEvent): boolean {
  return event.date.includes('T');
}

/** Whole calendar days from today to the event; negative once it's past. */
export function daysUntil(event: RaceEvent, now = new Date()): number {
  const start = eventStart(event);
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.round((day(start) - day(now)) / 86_400_000);
}

/**
 * Past races stay on the site (list and deep link) through the end of the calendar year they ran in,
 * for people looking up results or info; on January 1 last year's races drop off.
 */
export function isStillListed(event: RaceEvent, now = new Date()): boolean {
  return !isPast(event, now) || eventStart(event).getFullYear() === now.getFullYear();
}

/** An event stays "upcoming" through the end of its day. */
export function isPast(event: RaceEvent, now = new Date()): boolean {
  return daysUntil(event, now) < 0;
}

/** "Today", "Tomorrow", "in 23 days", or null when it's far off or past. */
export function countdown(event: RaceEvent, now = new Date()): string | null {
  const days = daysUntil(event, now);
  if (days < 0 || days > 60) return null;
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `in ${days} days`;
}

export function posterUrl(event: RaceEvent): string | null {
  if (!event.poster) return null;
  return /^https?:\/\//.test(event.poster) ? event.poster : `assets/events/${event.poster}`;
}

export function startTimeLabel(event: RaceEvent): string | null {
  return hasStartTime(event) ? eventStart(event).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : null;
}
