import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './components/header.component';
import { PageBackdropComponent } from './components/page-backdrop.component';
import { SnowComponent } from './components/snow.component';
import { holidayLightsSeason } from './components/holiday-lights.component';

@Component({
    selector: 'app-root',
    imports: [RouterOutlet, HeaderComponent, PageBackdropComponent, SnowComponent],
    templateUrl: './app.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'trail-status-app';
  /** Snow falls alongside the header's holiday lights, December 1 through January 6. */
  readonly snow = holidayLightsSeason();
}
