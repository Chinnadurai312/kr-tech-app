import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { CaseStudy, Industry, Page, Service } from '../contracts';
import { dataOf, type Loaded } from '../core/load';
import { Seo } from '../core/seo';
import { Site } from '../core/site';
import { CtaBand } from '../shared/cta-band';
import { PageIntro } from '../shared/page-intro';
import { CaseCards } from '../shared/sections';
import { Fallback } from './not-found';

/** One service or one industry. */
@Component({
  imports: [PageIntro, CtaBand, CaseCards, RouterLink, Fallback],
  template: `
    @if (data(); as d) {
      <app-page-intro [heading]="d.item.title" [text]="d.item.summary" [parent]="parent()" />
      <div class="wrap section grid gap-12 lg:grid-cols-[2fr_1fr] lg:gap-20">
        <div class="prose" [innerHTML]="d.item.body_html"></div>
        <aside class="space-y-10">
          @if (d.item.highlights.length) {
            <div class="rounded-card bg-mist p-7">
              <h2 class="text-xl sm:text-xl">At a glance</h2>
              <ul class="mt-4 space-y-3">
                @for (h of d.item.highlights; track h) {
                  <li class="flex gap-3"><span aria-hidden="true" class="font-bold text-brand-dark">✓</span>{{ h }}</li>
                }
              </ul>
            </div>
          }
          <nav [attr.aria-label]="'More ' + kind()">
            <h2 class="text-xl sm:text-xl">{{ kind() === 'services' ? 'Related services' : 'Other industries' }}</h2>
            <ul class="mt-3">
              @for (o of others(); track o.slug) {
                <li><a [routerLink]="['/', kind(), o.slug]" class="link inline-block py-1.5">{{ o.title }}</a></li>
              }
            </ul>
          </nav>
        </aside>
      </div>
      @if (d.work.items.length) {
        <section class="wrap pb-16 sm:pb-24" aria-labelledby="work-title">
          <h2 id="work-title">Related work</h2>
          <app-case-cards class="mt-10 block" [items]="d.work.items" />
        </section>
      }
      <app-cta-band [place]="kind()" />
    } @else {
      <app-fallback [state]="page().state" />
    }
  `,
})
export class TopicPage {
  private readonly site = inject(Site);
  readonly kind = input.required<'services' | 'industries'>();
  readonly page = input.required<Loaded<{ item: Service | Industry; work: Page<CaseStudy> }>>();
  protected readonly data = computed(() => dataOf(this.page()));
  protected readonly parent = computed(() =>
    this.kind() === 'services' ? { path: '/services', label: 'Services' } : { path: '/industries', label: 'Industries' },
  );
  protected readonly others = computed(() => {
    const item = this.data()?.item;
    if (!item) return [];
    const all = this.site.data()[this.kind()];
    return all
      .filter((x) => x.slug !== item.slug)
      .filter((x) => !('category_slug' in item) || x.category_slug === item.category_slug);
  });

  constructor() {
    const seo = inject(Seo);
    effect(() => {
      const item = this.data()?.item;
      if (!item) return;
      const { path, label } = this.parent();
      const url = `${path}/${item.slug}`;
      seo.set({
        title: item.seo_title || item.title,
        description: item.seo_description || item.summary,
        path: url,
        crumbs: [{ name: label, path }, { name: item.title, path: url }],
        jsonLd:
          this.kind() === 'services'
            ? [{
                '@type': 'Service',
                name: item.title,
                description: item.summary,
                url: seo.origin + url,
                provider: { '@id': `${seo.origin}/#organization` },
              }]
            : [],
      });
    });
  }
}
