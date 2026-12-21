import { NgOptimizedImage } from '@angular/common';
import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { CaseStudy } from '../contracts';
import { dataOf, type Loaded } from '../core/load';
import { Seo } from '../core/seo';
import { Site } from '../core/site';
import { CtaBand } from '../shared/cta-band';
import { PageIntro } from '../shared/page-intro';
import { Fallback } from './not-found';

@Component({
  imports: [PageIntro, CtaBand, RouterLink, NgOptimizedImage, Fallback],
  template: `
    @if (data(); as c) {
      <app-page-intro [heading]="c.title" [text]="c.summary" [parent]="{ path: '/work', label: 'Our work' }" />
      <article class="wrap section">
        @if (c.cover_image_url; as src) {
          <div class="relative mb-14 aspect-video overflow-hidden rounded-card bg-mist"><img [ngSrc]="src" fill priority alt="" class="object-cover" sizes="100vw" /></div>
        }
        <div class="grid gap-12 lg:grid-cols-[2fr_1fr] lg:gap-20">
          <div class="space-y-12">
            @for (part of parts(); track part.title) {
              <section><h2>{{ part.title }}</h2><div class="prose mt-5" [innerHTML]="part.html"></div></section>
            }
          </div>
          <aside class="space-y-7">
            @if (c.client_label) { <div><p class="font-semibold">Client</p><p class="mt-1 text-slate">{{ c.client_label }}</p></div> }
            @if (c.service_slugs.length) {
              <div><p class="font-semibold">Services</p>
                <ul class="mt-1">@for (s of c.service_slugs; track s) { <li><a [routerLink]="['/services', s]" class="link inline-block py-1">{{ site.title('services', s) }}</a></li> }</ul>
              </div>
            }
            @if (c.industry_slugs.length) {
              <div><p class="font-semibold">Industry</p>
                <ul class="mt-1">@for (i of c.industry_slugs; track i) { <li><a [routerLink]="['/industries', i]" class="link inline-block py-1">{{ site.title('industries', i) }}</a></li> }</ul>
              </div>
            }
          </aside>
        </div>
      </article>
      <app-cta-band place="case-study" />
    } @else {
      <app-fallback [state]="page().state" />
    }
  `,
})
export class WorkDetailPage {
  protected readonly site = inject(Site);
  readonly page = input.required<Loaded<CaseStudy>>();
  protected readonly data = computed(() => dataOf(this.page()));
  protected readonly parts = computed(() => {
    const c = this.data();
    return [
      { title: 'The challenge', html: c?.challenge_html },
      { title: 'What we did', html: c?.solution_html },
      { title: 'The outcome', html: c?.outcome_html },
    ].filter((p) => p.html);
  });

  constructor() {
    const seo = inject(Seo);
    effect(() => {
      const c = this.data();
      if (!c) return;
      const path = `/work/${c.slug}`;
      seo.set({
        title: c.seo_title || c.title,
        description: c.seo_description || c.summary,
        path,
        image: c.cover_image_url,
        crumbs: [{ name: 'Work', path: '/work' }, { name: c.title, path }],
      });
    });
  }
}
