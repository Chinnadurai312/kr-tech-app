import { Component, computed, effect, inject, input } from '@angular/core';
import type { Job } from '../contracts';
import { dataOf, type Loaded } from '../core/load';
import { Seo } from '../core/seo';
import { ApplicationForm } from '../shared/application-form';
import { PageIntro } from '../shared/page-intro';
import { Fallback } from './not-found';

const SCHEMA_TYPES: Record<string, string> = {
  'Full-time': 'FULL_TIME', 'Part-time': 'PART_TIME', Contract: 'CONTRACTOR', Internship: 'INTERN',
};

@Component({
  imports: [PageIntro, ApplicationForm, Fallback],
  template: `
    @if (data(); as j) {
      <app-page-intro [heading]="j.title" [text]="j.summary" [parent]="{ path: '/careers', label: 'Careers' }">
        <p class="mt-6 font-semibold">{{ j.location }}, {{ j.employment_type }}</p>
      </app-page-intro>
      <div class="wrap section grid gap-14 lg:grid-cols-2">
        <div class="prose" [innerHTML]="j.body_html"></div>
        <section aria-labelledby="apply-title">
          <h2 id="apply-title">Apply for this role</h2>
          <app-application-form class="mt-8 block" [slug]="j.slug" />
        </section>
      </div>
    } @else {
      <app-fallback [state]="page().state" />
    }
  `,
})
export class JobPage {
  readonly page = input.required<Loaded<Job>>();
  protected readonly data = computed(() => dataOf(this.page()));
  constructor() {
    const seo = inject(Seo);
    effect(() => {
      const j = this.data();
      if (!j) return;
      const path = `/careers/${j.slug}`;
      const remote = /remote/i.test(j.location);
      seo.set({
        title: j.seo_title || j.title,
        description: j.seo_description || j.summary,
        path,
        crumbs: [{ name: 'Careers', path: '/careers' }, { name: j.title, path }],
        jsonLd: [{
          '@type': 'JobPosting',
          title: j.title,
          description: j.body_html || j.summary,
          datePosted: j.published_at,
          employmentType: SCHEMA_TYPES[j.employment_type],
          hiringOrganization: { '@id': `${seo.origin}/#organization` },
          jobLocation: { '@type': 'Place', address: j.location },
          ...(remote && { jobLocationType: 'TELECOMMUTE' }),
        }],
      });
    });
  }
}
