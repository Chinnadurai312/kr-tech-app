import { DatePipe, NgOptimizedImage } from '@angular/common';
import { Component, computed, effect, inject, input } from '@angular/core';
import type { Post } from '../contracts';
import { dataOf, type Loaded } from '../core/load';
import { Seo } from '../core/seo';
import { CtaBand } from '../shared/cta-band';
import { PageIntro } from '../shared/page-intro';
import { Fallback } from './not-found';

@Component({
  imports: [PageIntro, CtaBand, DatePipe, NgOptimizedImage, Fallback],
  template: `
    @if (data(); as p) {
      <article>
        <app-page-intro [heading]="p.title" [text]="p.excerpt" [parent]="{ path: '/blog', label: 'Blog' }">
          <p class="mt-6 text-slate">By {{ p.author_name }}, <time [attr.datetime]="p.published_at">{{ p.published_at | date: 'd MMMM y' : 'UTC' }}</time></p>
        </app-page-intro>
        <div class="wrap section">
          @if (p.cover_image_url; as src) {
            <div class="relative mb-12 aspect-video max-w-4xl overflow-hidden rounded-card bg-mist"><img [ngSrc]="src" fill priority alt="" class="object-cover" sizes="(min-width: 900px) 56rem, 100vw" /></div>
          }
          <div class="prose" [innerHTML]="p.body_html"></div>
        </div>
      </article>
      <app-cta-band place="post" />
    } @else {
      <app-fallback [state]="page().state" />
    }
  `,
})
export class PostPage {
  readonly page = input.required<Loaded<Post>>();
  protected readonly data = computed(() => dataOf(this.page()));
  constructor() {
    const seo = inject(Seo);
    effect(() => {
      const p = this.data();
      if (!p) return;
      const path = `/blog/${p.slug}`;
      seo.set({
        title: p.seo_title || p.title,
        description: p.seo_description || p.excerpt,
        path,
        type: 'article',
        image: p.cover_image_url,
        crumbs: [{ name: 'Blog', path: '/blog' }, { name: p.title, path }],
        jsonLd: [{
          '@type': 'BlogPosting',
          headline: p.title,
          description: p.excerpt,
          datePublished: p.published_at,
          dateModified: p.updated_at,
          image: p.cover_image_url || undefined,
          author: { '@type': 'Organization', name: p.author_name },
          publisher: { '@id': `${seo.origin}/#organization` },
          mainEntityOfPage: seo.origin + path,
        }],
      });
    });
  }
}
