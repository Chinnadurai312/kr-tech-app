import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import type { CaseStudy, Page } from '../contracts';
import { dataOf, type Loaded } from '../core/load';
import { Seo } from '../core/seo';
import { Site } from '../core/site';
import { CtaBand } from '../shared/cta-band';
import { PageIntro } from '../shared/page-intro';
import { Pager } from '../shared/pager';
import { CaseCards } from '../shared/sections';
import { Fallback } from './not-found';

@Component({
  imports: [PageIntro, CaseCards, CtaBand, Pager, Fallback, RouterLink],
  template: `
    @if (data(); as d) {
      <app-page-intro heading="Our work" text="Projects described by the problem, the decisions and the result." />
      <div class="wrap section">
        @if (d.total || filtered()) {
          <div class="mb-10 grid gap-5 sm:max-w-2xl sm:grid-cols-2">
            <div>
              <label for="filter-service" class="label">Service</label>
              <select id="filter-service" class="field" (change)="filter('service', $event)">
                <option value="">All services</option>
                @for (s of site.data().services; track s.slug) { <option [value]="s.slug" [selected]="s.slug === service()">{{ s.title }}</option> }
              </select>
            </div>
            <div>
              <label for="filter-industry" class="label">Industry</label>
              <select id="filter-industry" class="field" (change)="filter('industry', $event)">
                <option value="">All industries</option>
                @for (i of site.industries(); track i.slug) { <option [value]="i.slug" [selected]="i.slug === industry()">{{ i.title }}</option> }
              </select>
            </div>
          </div>
        }
        <p class="sr-only" role="status">{{ d.total }} case studies</p>
        @if (d.items.length) {
          <app-case-cards [items]="d.items" />
          <app-pager [of]="d" />
        } @else if (filtered()) {
          <p class="lead">No case studies match these filters. <a routerLink="/work" class="link">Show all work</a></p>
        } @else {
          <h2 class="text-2xl sm:text-2xl">Our case studies are being prepared</h2>
          <p class="lead mt-4 max-w-xl">We publish a project only with the client's approval. Until then, <a routerLink="/contact" class="link">ask us</a> about experience relevant to yours.</p>
        }
      </div>
      <app-cta-band place="work" />
    } @else {
      <app-fallback [state]="page().state" />
    }
  `,
})
export class WorkPage {
  private readonly router = inject(Router);
  protected readonly site = inject(Site);
  readonly page = input.required<Loaded<Page<CaseStudy>>>();
  /** From the query string. */
  readonly service = input<string>();
  readonly industry = input<string>();
  protected readonly data = computed(() => dataOf(this.page()));
  protected readonly filtered = computed(() => !!(this.service() || this.industry()));

  constructor() {
    inject(Seo).set({
      title: 'Our work',
      description: 'Case studies from KR Tech Solutions, by service and industry.',
      path: '/work',
      crumbs: [{ name: 'Work', path: '/work' }],
    });
  }
  protected filter(key: 'service' | 'industry', event: Event) {
    const value = (event.target as HTMLSelectElement).value || null;
    void this.router.navigate(['/work'], { queryParams: { [key]: value, page: null }, queryParamsHandling: 'merge' });
  }
}
