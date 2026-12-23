import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TrackConsultation } from '../core/analytics';
import { HeroArt } from './hero-art';

/** Poster-style opening: kicker, tall condensed title with a blue first word, and the hexagon art. */
@Component({
  selector: 'app-hero',
  imports: [RouterLink, TrackConsultation, HeroArt],
  template: `
    <section class="relative overflow-hidden border-b border-line">
      <div aria-hidden="true" class="absolute inset-y-0 right-0 hidden w-[46%] lg:block">
        <div class="absolute inset-0 bg-navy [clip-path:polygon(30%_0,100%_0,100%_100%,0_100%)]"></div>
        <div class="absolute inset-0 bg-indigo [clip-path:polygon(70%_0,100%_0,100%_32%)]"></div>
        <div class="absolute inset-0 bg-brand [clip-path:polygon(100%_52%,100%_100%,38%_100%)]"></div>
      </div>
      <div class="wrap relative grid items-center gap-10 py-14 lg:grid-cols-[1.25fr_1fr] lg:py-20">
        <div>
          <h1>
            <span class="kicker">{{ kicker() }}</span>
            <span class="display mt-3 block text-6xl leading-[0.95] sm:text-7xl lg:text-8xl"><span class="text-brand">{{ accent() }}</span> {{ title() }}</span>
          </h1>
          <p class="lead mt-7 max-w-xl text-ink/80">{{ text() }}</p>
          <div class="mt-9 flex flex-wrap gap-4">
            <a routerLink="/contact" [track]="place()" class="btn btn-primary">Free Consultation</a>
            <a [routerLink]="secondary().path" class="btn btn-line text-navy">{{ secondary().label }}</a>
          </div>
        </div>
        <app-hero-art class="mx-auto block w-full max-w-[17rem] sm:max-w-xs lg:max-w-md" />
      </div>
    </section>
  `,
})
export class Hero {
  readonly kicker = input.required<string>();
  readonly accent = input.required<string>();
  readonly title = input.required<string>();
  readonly text = input.required<string>();
  readonly place = input.required<string>();
  readonly secondary = input.required<{ path: string; label: string }>();
}
