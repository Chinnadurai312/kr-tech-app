import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VALUES } from '../content';
import type { CaseStudy, Page, Post } from '../contracts';
import { dataOf, type Loaded } from '../core/load';
import { Seo } from '../core/seo';
import { Site } from '../core/site';
import { CtaBand } from '../shared/cta-band';
import { CaseCards, PostList, ServiceDirectory, StatStrip } from '../shared/sections';
import { Hero } from '../shared/hero';

@Component({
  imports: [RouterLink, Hero, ServiceDirectory, StatStrip, CaseCards, PostList, CtaBand],
  template: `
    <app-hero kicker="Empowering your business with our" accent="IT" title="Solutions" place="home-hero"
      text="We design, build and look after digital products, from a first version to a platform your customers rely on."
      [secondary]="{ path: '/services', label: 'See what we do' }" />
    <app-stat-strip />

    <section class="wrap section" aria-labelledby="services-title">
      <h2 id="services-title"><span class="ribbon">Our services</span><span class="slash" aria-hidden="true"></span><span class="mt-6 block max-w-2xl">What we can take off your list</span></h2>
      <app-service-directory class="mt-10 block" />
    </section>

    <section class="bg-mist" aria-labelledby="industries-title">
      <div class="wrap section grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <h2 id="industries-title">Industries we build for</h2>
          <p class="lead mt-5">Each one has its own pace, rules and pressures. We design around them.</p>
        </div>
        <ul>
          @for (i of site.industries(); track i.slug) {
            <li class="border-t border-ink/15">
              <a [routerLink]="['/industries', i.slug]" class="group grid gap-1 rounded py-5 sm:grid-cols-[1fr_1.4fr] sm:gap-6">
                <span class="font-display text-xl font-semibold group-hover:text-brand-dark group-hover:underline">{{ i.title }}</span>
                <span class="text-slate">{{ i.summary }}</span>
              </a>
            </li>
          }
        </ul>
      </div>
    </section>

    @if (data()?.work?.items; as work) {
      @if (work.length) {
        <section class="wrap section" aria-labelledby="work-title">
          <h2 id="work-title">Recent work</h2>
          <app-case-cards class="mt-10 block" [items]="work" />
          <p class="mt-8"><a routerLink="/work" class="link">All case studies</a></p>
        </section>
      }
    }

    <section class="wrap section" aria-labelledby="why-title">
      <h2 id="why-title" class="max-w-2xl">Why teams work with KR Tech</h2>
      <ul class="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-3">
        @for (v of values; track v.title) {
          <li><h3>{{ v.title }}</h3><p class="mt-2 text-slate">{{ v.text }}</p></li>
        }
      </ul>
    </section>

    @if (data()?.posts?.items; as posts) {
      @if (posts.length) {
        <section class="wrap pb-16 sm:pb-24" aria-labelledby="posts-title">
          <h2 id="posts-title">From the blog</h2>
          <app-post-list class="mt-10 block" [items]="posts" />
        </section>
      }
    }
    <app-cta-band place="home-end" />
  `,
})
export class HomePage {
  protected readonly site = inject(Site);
  protected readonly values = VALUES.slice(0, 3);
  readonly page = input.required<Loaded<{ work: Page<CaseStudy>; posts: Page<Post> }>>();
  protected readonly data = computed(() => dataOf(this.page()));

  constructor() {
    const seo = inject(Seo);
    effect(() => {
      const s = this.site.settings();
      seo.set({
        title: `${s.company_name}: ${s.tagline || 'software development'}`,
        description: s.description || 'We design, build and look after digital products for growing businesses.',
        path: '/',
      });
    });
  }
}
