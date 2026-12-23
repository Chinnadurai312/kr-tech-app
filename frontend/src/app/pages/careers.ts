import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Job, Page } from '../contracts';
import { dataOf, type Loaded } from '../core/load';
import { Seo } from '../core/seo';
import { isPlaceholder, Site } from '../core/site';
import { PageIntro } from '../shared/page-intro';
import { Fallback } from './not-found';

@Component({
  imports: [PageIntro, RouterLink, Fallback],
  template: `
    @if (data(); as d) {
      <app-page-intro heading="Careers" text="Work with people who like clear problems, honest feedback and software that gets used." />
      <section class="wrap section" aria-labelledby="roles-title">
        <h2 id="roles-title">Open roles</h2>
        @if (d.items.length) {
          <ul class="mt-8 border-b border-line">
            @for (j of d.items; track j.slug) {
              <li class="grid gap-2 border-t border-line py-7 md:grid-cols-[1.4fr_1fr]">
                <div>
                  <h3 class="text-2xl"><a [routerLink]="['/careers', j.slug]" class="rounded hover:text-brand-dark hover:underline">{{ j.title }}</a></h3>
                  <p class="mt-2 text-slate">{{ j.summary }}</p>
                </div>
                <p class="md:text-right">{{ j.location }}<br />{{ j.employment_type }}</p>
              </li>
            }
          </ul>
        } @else {
          <p class="lead mt-5 max-w-xl">We have no open roles at the moment. New ones will appear here first.</p>
          @if (site.settings().careers_email; as email) {
            @if (!isPlaceholder(email)) { <p class="mt-4">You can also introduce yourself at <a [href]="'mailto:' + email" class="link">{{ email }}</a>.</p> }
          }
        }
      </section>
    } @else {
      <app-fallback [state]="page().state" />
    }
  `,
})
export class CareersPage {
  protected readonly site = inject(Site);
  protected readonly isPlaceholder = isPlaceholder;
  readonly page = input.required<Loaded<Page<Job>>>();
  protected readonly data = computed(() => dataOf(this.page()));
  constructor() {
    inject(Seo).set({
      title: 'Careers',
      description: 'Open roles at KR Tech Solutions.',
      path: '/careers',
      crumbs: [{ name: 'Careers', path: '/careers' }],
    });
  }
}
