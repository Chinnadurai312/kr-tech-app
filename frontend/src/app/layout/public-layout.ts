import { afterNextRender, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Analytics } from '../core/analytics';
import { SiteFooter } from './footer';
import { SiteHeader } from './header';

@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet, SiteHeader, SiteFooter],
  template: `
    <a href="#main" (click)="skip($event, main)"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-3 focus:text-white">
      Skip to main content
    </a>
    <app-header />
    <main #main id="main" tabindex="-1" class="min-h-[60vh] outline-none"><router-outlet /></main>
    <app-footer />
    @if (analytics.askConsent()) {
      <section aria-label="Analytics choice"
        class="fixed inset-x-4 bottom-4 z-40 rounded-card border border-line bg-white p-5 shadow-xl sm:left-auto sm:max-w-md">
        <p>May we use analytics to see which pages are useful? Nothing is loaded unless you agree.</p>
        <div class="mt-4 flex gap-3">
          <button type="button" class="btn btn-dark" (click)="analytics.answer(true)">Allow</button>
          <button type="button" class="btn btn-line" (click)="analytics.answer(false)">No thanks</button>
        </div>
      </section>
    }
  `,
})
export class PublicLayout {
  protected readonly analytics = inject(Analytics);
  constructor() {
    afterNextRender(() => this.analytics.init());
  }
  /** The base tag would turn "#main" into a link to the home page. */
  protected skip(event: Event, main: HTMLElement) {
    event.preventDefault();
    main.focus();
  }
}
