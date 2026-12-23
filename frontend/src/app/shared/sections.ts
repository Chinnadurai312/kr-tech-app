import { DatePipe, NgOptimizedImage } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MODELS, PROCESS } from '../content';
import type { CaseStudy, Faq, Post } from '../contracts';
import { Site } from '../core/site';

/** Services as a directory: category on the left, links on the right. */
@Component({
  selector: 'app-service-directory',
  imports: [RouterLink],
  template: `
    @for (group of site.groups(); track group.slug) {
      <div class="grid gap-5 border-t border-line py-9 lg:grid-cols-[1fr_2fr]">
        <div>
          <h3 class="text-2xl">{{ group.title }}</h3>
          <p class="mt-2 max-w-xs text-slate">{{ group.summary }}</p>
        </div>
        <ul class="grid gap-x-10 sm:grid-cols-2">
          @for (s of group.services; track s.slug) {
            <li>
              <a [routerLink]="['/services', s.slug]" class="group flex gap-3 rounded py-3">
                <svg viewBox="0 0 12 14" class="mt-1.5 size-3.5 shrink-0 fill-brand" aria-hidden="true"><path d="M0 0l12 7-12 7 4-7z" /></svg>
                <span><span class="text-lg font-semibold group-hover:text-brand-dark group-hover:underline">{{ s.title }}</span>
                @if (detailed()) { <span class="mt-1 block text-slate">{{ s.summary }}</span> }</span>
              </a>
            </li>
          }
        </ul>
      </div>
    }
  `,
})
export class ServiceDirectory {
  protected readonly site = inject(Site);
  readonly detailed = input(false);
}

@Component({
  selector: 'app-stat-strip',
  template: `
    @if (site.settings().statistics.length) {
      <section aria-label="In numbers" class="border-b border-line">
        <dl class="wrap flex flex-wrap justify-between gap-x-12 gap-y-8 py-12">
          @for (s of site.settings().statistics; track s.label) {
            <div class="flex flex-col-reverse">
              <dt class="text-slate">{{ s.label }}</dt>
              <dd class="font-display text-4xl font-semibold text-brand-dark">{{ s.value }}</dd>
            </div>
          }
        </dl>
      </section>
    }
  `,
})
export class StatStrip {
  protected readonly site = inject(Site);
}

@Component({
  selector: 'app-case-cards',
  imports: [RouterLink, NgOptimizedImage],
  template: `
    <ul class="grid gap-8 md:grid-cols-2">
      @for (c of items(); track c.slug) {
        <li>
          <a [routerLink]="['/work', c.slug]" class="group block h-full overflow-hidden rounded-card border border-line hover:border-navy">
            @if (c.cover_image_url; as src) {
              <span class="relative block aspect-video bg-mist"><img [ngSrc]="src" fill alt="" class="object-cover" sizes="(min-width: 768px) 50vw, 100vw" /></span>
            }
            <span class="block p-6">
              @if (c.client_label) { <span class="text-sm text-slate">{{ c.client_label }}</span> }
              <span class="mt-1 block font-display text-2xl font-semibold group-hover:text-brand-dark">{{ c.title }}</span>
              <span class="mt-3 block text-slate">{{ c.summary }}</span>
            </span>
          </a>
        </li>
      }
    </ul>
  `,
})
export class CaseCards {
  readonly items = input.required<CaseStudy[]>();
}

@Component({
  selector: 'app-post-list',
  imports: [RouterLink, DatePipe],
  template: `
    <ul class="grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
      @for (p of items(); track p.slug) {
        <li class="border-t-2 border-ink pt-5">
          <time [attr.datetime]="p.published_at" class="text-sm text-slate">{{ p.published_at | date: 'd MMMM y' : 'UTC' }}</time>
          <h3 class="mt-2 text-2xl"><a [routerLink]="['/blog', p.slug]" class="rounded hover:text-brand-dark hover:underline">{{ p.title }}</a></h3>
          <p class="mt-3 text-slate">{{ p.excerpt }}</p>
        </li>
      }
    </ul>
  `,
})
export class PostList {
  readonly items = input.required<Post[]>();
}

@Component({
  selector: 'app-faq-list',
  template: `
    <div class="divide-y divide-line border-y border-line">
      @for (f of items(); track f.id) {
        <details class="group">
          <summary class="flex items-start justify-between gap-6 rounded py-5 text-lg font-semibold">
            {{ f.question }}
            <span aria-hidden="true" class="text-2xl leading-none text-brand-dark transition-transform group-open:rotate-45">+</span>
          </summary>
          <p class="max-w-prose pb-6 text-slate">{{ f.answer }}</p>
        </details>
      }
    </div>
  `,
  styles: `summary { list-style: none; } summary::-webkit-details-marker { display: none; }`,
})
export class FaqList {
  readonly items = input.required<Faq[]>();
}

@Component({
  selector: 'app-process-steps',
  template: `
    <ol class="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
      @for (step of steps; track step.name; let i = $index) {
        <li class="flex gap-5">
          <span class="font-display text-3xl font-semibold text-brand-dark" aria-hidden="true">{{ i + 1 }}</span>
          <div>
            <h3>{{ step.name }}</h3>
            <p class="mt-1.5 text-slate">{{ step.text }}</p>
          </div>
        </li>
      }
    </ol>
  `,
})
export class ProcessSteps {
  protected readonly steps = PROCESS;
}

@Component({
  selector: 'app-model-rows',
  template: `
    <div class="border-b border-line">
      @for (m of models; track m.name) {
        <div class="grid gap-3 border-t border-line py-7 lg:grid-cols-[1fr_1.4fr_1fr] lg:gap-10">
          <h3 class="text-2xl">{{ m.name }}</h3>
          <div>
            <p class="text-lg">{{ m.text }}</p>
            @if (detailed()) { <p class="mt-3 text-slate">{{ m.detail }}</p> }
          </div>
          <p><span class="font-semibold">Best for:</span> {{ m.best }}</p>
        </div>
      }
    </div>
  `,
})
export class ModelRows {
  protected readonly models = MODELS;
  readonly detailed = input(false);
}
