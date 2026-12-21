import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TrackConsultation } from '../core/analytics';

@Component({
  selector: 'app-cta-band',
  imports: [RouterLink, TrackConsultation],
  template: `
    <section class="bg-pine text-white">
      <div class="wrap flex flex-col gap-8 py-14 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2>{{ heading() }}</h2>
          <p class="mt-3 max-w-xl text-lg text-white/90">{{ text() }}</p>
        </div>
        <a routerLink="/contact" [track]="place()" class="btn btn-primary shrink-0 self-start lg:self-auto">Free Consultation</a>
      </div>
    </section>
  `,
})
export class CtaBand {
  readonly heading = input('Tell us what you are trying to build');
  readonly text = input('A first conversation costs nothing, and you leave with a clear next step.');
  readonly place = input('band');
}
