import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Seo } from '../core/seo';
import { Site } from '../core/site';
import { CtaBand } from '../shared/cta-band';
import { PageIntro } from '../shared/page-intro';

@Component({
  imports: [PageIntro, CtaBand, RouterLink],
  template: `
    <app-page-intro heading="Industries" text="We learn how your sector works before we suggest what to build." />
    <ul class="wrap section grid gap-x-14 gap-y-12 md:grid-cols-2">
      @for (i of site.industries(); track i.slug) {
        <li class="border-t-2 border-ink pt-6">
          <h2 class="text-2xl sm:text-3xl"><a [routerLink]="['/industries', i.slug]" class="rounded hover:text-brand-dark hover:underline">{{ i.title }}</a></h2>
          <p class="mt-3 text-lg text-slate">{{ i.summary }}</p>
        </li>
      }
    </ul>
    <app-cta-band place="industries" />
  `,
})
export class IndustriesPage {
  protected readonly site = inject(Site);
  constructor() {
    inject(Seo).set({
      title: 'Industries',
      description: 'Software for healthcare, retail, logistics, education, manufacturing and technology companies.',
      path: '/industries',
      crumbs: [{ name: 'Industries', path: '/industries' }],
    });
  }
}
