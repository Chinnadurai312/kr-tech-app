import { Component, effect, inject, input, RESPONSE_INIT } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Seo } from '../core/seo';

/** Shown when a page does not exist or its data could not be loaded. Sets the real HTTP status. */
@Component({
  selector: 'app-fallback',
  imports: [RouterLink],
  template: `
    <div class="wrap section">
      @if (state() === 'error') {
        <h1>This page is not available right now</h1>
        <p class="lead mt-6 max-w-xl">We could not load the content. Please try again in a moment.</p>
        <button type="button" class="btn btn-dark mt-8" (click)="reload()">Try again</button>
      } @else {
        <h1>We cannot find that page</h1>
        <p class="lead mt-6 max-w-xl">The address may be wrong, or the page may have moved.</p>
        <p class="mt-8 flex flex-wrap gap-4">
          <a routerLink="/" class="btn btn-dark">Go to the home page</a>
          <a routerLink="/services" class="btn btn-line">See our services</a>
        </p>
      }
    </div>
  `,
})
export class Fallback {
  readonly state = input<string>('missing');
  constructor() {
    const seo = inject(Seo);
    const response = inject(RESPONSE_INIT, { optional: true });
    const router = inject(Router);
    effect(() => {
      const failed = this.state() === 'error';
      if (response) response.status = failed ? 503 : 404;
      seo.set({
        title: failed ? 'Page unavailable' : 'Page not found',
        description: 'This page could not be shown.',
        path: router.url.split('?')[0],
        noindex: true,
      });
    });
  }
  protected reload() {
    location.reload();
  }
}
