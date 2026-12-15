import { Injectable, inject, signal } from '@angular/core';
import { TrailDto } from '../models/trail-dto.model';
import { TrailService } from './trail.service';
import { RegionalWeatherService } from './regional-weather.service';
import { cacheTrails, readCachedTrails } from './trail-cache';

/**
 * Trail names and live statuses for pages other than the trail list (the events pages show the
 * race's trail and whether it's open). Paints the last visit's list first, like the trail list does.
 */
@Injectable({
  providedIn: 'root'
})
export class TrailDirectoryService {
  private readonly trailService = inject(TrailService);
  private readonly regionalWeather = inject(RegionalWeatherService);
  private requested = false;

  readonly trails = signal<TrailDto[]>(readCachedTrails()?.trails ?? []);

  load(): void {
    if (this.requested) return;
    this.requested = true;
    this.trailService.getTrails().subscribe({
      next: trails => {
        this.trails.set(trails ?? []);
        cacheTrails(this.trails());
        // Someone landing on an event first still gets the header's sunset pill.
        const reference = this.trails().find(t => t.latitude && t.longitude);
        if (reference) this.regionalWeather.load(reference.trailId);
      },
      error: err => {
        this.requested = false;
        console.error('Error loading trails:', err);
      }
    });
  }

  find(trailId: number | null | undefined): TrailDto | null {
    return trailId == null ? null : this.trails().find(t => t.trailId === trailId) ?? null;
  }
}
