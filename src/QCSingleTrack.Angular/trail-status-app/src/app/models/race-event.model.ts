/**
 * One race or event, as listed in src/assets/events/events.json.
 *
 * To add one: drop the poster image into src/assets/events/ and add an entry to events.json.
 */
export interface RaceEvent {
  /** URL slug for deep links (/events/<id>). Never change it once the event is shared. */
  id: string;
  title: string;
  /** Local date, optionally with a start time: "2027-04-18" or "2027-04-18T09:00". */
  date: string;
  /** Poster file name in src/assets/events/, or a full https:// URL. */
  poster?: string | null;
  registerUrl?: string | null;
  /** Plain text; blank lines start new paragraphs. */
  description?: string | null;
  /** The trail it happens on (the ID in /trails/<id>). */
  trailId?: number | null;
}
