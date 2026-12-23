import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TrackConsultation } from '../core/analytics';

@Component({
  selector: 'app-cta-band',
  imports: [RouterLink, TrackConsultation],
  template: `
    <section class="relative overflow-hidden bg-navy text-white">
      <div aria-hidden="true" class="absolute inset-y-0 right-0 hidden w-1/3 bg-indigo [clip-path:polygon(35%_0,100%_0,100%_100%,0_100%)] md:block"></div>
      <div class="wrap relative flex flex-col gap-8 py-14 lg:flex-row lg:items-center lg:justify-between">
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
