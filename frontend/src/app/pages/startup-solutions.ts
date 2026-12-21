import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COMMITMENTS, STAGES, VALUES } from '../content';
import type { CaseStudy, Faq, Page, Post, Testimonial } from '../contracts';
import { TrackConsultation } from '../core/analytics';
import { dataOf, type Loaded } from '../core/load';
import { Seo } from '../core/seo';
import { ContactSection } from '../shared/contact-section';
import { CtaBand } from '../shared/cta-band';
import { CaseCards, FaqList, ModelRows, PostList, ProcessSteps, ServiceDirectory, StatStrip } from '../shared/sections';
import { StagePath } from '../shared/stage-path';

interface Data {
  work: Page<CaseStudy>;
  testimonials: Page<Testimonial>;
  faqs: Page<Faq>;
  posts: Page<Post>;
}

@Component({
  imports: [
    RouterLink, TrackConsultation, StagePath, StatStrip, ServiceDirectory, CaseCards, ProcessSteps,
    ModelRows, FaqList, PostList, CtaBand, ContactSection,
  ],
  template: `
    <section class="bg-pine text-white">
      <div class="wrap grid items-center gap-12 py-16 lg:grid-cols-[1.15fr_1fr] lg:py-24">
        <div>
          <h1>Build the product your startup needs next</h1>
          <p class="mt-6 max-w-xl text-xl leading-relaxed text-white/90">Design, engineering and technical advice that match your stage, from the first test with users to a platform that carries real load.</p>
          <div class="mt-9 flex flex-wrap gap-4">
            <a routerLink="/contact" track="startup-hero" class="btn btn-primary">Free Consultation</a>
            <a routerLink="/work" class="btn btn-line hover:bg-white/10">See Our Work</a>
          </div>
        </div>
        <app-stage-path class="mx-auto block w-full max-w-lg" />
      </div>
    </section>

    <section class="wrap section" aria-labelledby="intro-title">
      <div class="grid gap-6 lg:grid-cols-2 lg:gap-16">
        <h2 id="intro-title">A technical partner that treats your runway as its own</h2>
        <p class="lead">Startups rarely fail because the code was not clever enough. They run out of time while building the wrong thing. We help you decide what to build, build it well and change course when the evidence says so.</p>
      </div>
      <ul class="mt-14 grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
        @for (v of values; track v.title) {
          <li><h3>{{ v.title }}</h3><p class="mt-2 text-slate">{{ v.text }}</p></li>
        }
      </ul>
    </section>
    <app-stat-strip />

    <section class="bg-ink text-white" aria-labelledby="commit-title">
      <div class="wrap section grid gap-10 lg:grid-cols-[1fr_1.8fr]">
        <h2 id="commit-title">What you can count on</h2>
        <ul class="grid gap-x-10 sm:grid-cols-2">
          @for (c of commitments; track c) {
            <li class="flex gap-3 border-t border-white/20 py-4 text-lg"><span aria-hidden="true" class="text-marigold">✓</span>{{ c }}</li>
          }
        </ul>
      </div>
    </section>

    <section class="wrap section" aria-labelledby="stages-title">
      <h2 id="stages-title" class="max-w-2xl">Help that fits the stage you are in</h2>
      <ol class="mt-12 grid gap-6 lg:grid-cols-3">
        @for (s of stages; track s.name; let i = $index) {
          <li class="flex flex-col rounded-card bg-mist p-7" [class.lg:mt-28]="i === 0" [class.lg:mt-14]="i === 1">
            <h3 class="text-2xl text-pine">{{ s.name }}</h3>
            <p class="mt-1 text-lg font-semibold">{{ s.goal }}</p>
            <p class="mt-6 font-semibold">You usually need</p>
            <ul class="mt-2 list-disc space-y-1.5 pl-5 text-slate">
              @for (n of s.needs; track n) { <li>{{ n }}</li> }
            </ul>
            <p class="mt-6 font-semibold">How we help</p>
            <p class="mt-2 text-slate">{{ s.help }}</p>
            <p class="mt-5"><a [routerLink]="s.link.path" class="link">{{ s.link.label }}</a></p>
          </li>
        }
      </ol>
    </section>

    <app-cta-band heading="Not sure which stage you are in?" text="Describe your product and your next deadline. We will tell you what we would do first." place="startup-stages" />

    <section class="wrap section" aria-labelledby="services-title">
      <h2 id="services-title" class="max-w-2xl">Services for startups</h2>
      <app-service-directory class="mt-10 block" />
    </section>

    @if (data(); as d) {
      @if (d.work.items.length) {
        <section class="bg-mist" aria-labelledby="work-title">
          <div class="wrap section">
            <h2 id="work-title">Featured work</h2>
            <app-case-cards class="mt-10 block" [items]="d.work.items" />
            <p class="mt-8"><a routerLink="/work" class="link">All case studies</a></p>
          </div>
        </section>
      }
      @if (d.testimonials.items.length) {
        <section class="wrap section" aria-labelledby="quotes-title">
          <h2 id="quotes-title">What clients say</h2>
          <div class="mt-10 grid gap-10 md:grid-cols-2">
            @for (t of d.testimonials.items; track t.id) {
              <figure class="border-l-4 border-marigold pl-6">
                <blockquote class="text-xl leading-relaxed">{{ t.quote }}</blockquote>
                <figcaption class="mt-4 text-slate"><span class="font-semibold text-ink">{{ t.author_name }}</span>@if (t.author_role) {, {{ t.author_role }}}@if (t.company) {, {{ t.company }}}</figcaption>
              </figure>
            }
          </div>
        </section>
      }
    }

    <section class="border-t border-line" aria-labelledby="process-title">
      <div class="wrap section">
        <h2 id="process-title">How we work</h2>
        <app-process-steps class="mt-12 block" />
      </div>
    </section>

    <section class="wrap pb-16 sm:pb-24" aria-labelledby="models-title">
      <h2 id="models-title">Ways to work together</h2>
      <app-model-rows class="mt-10 block" />
      <p class="mt-8 flex flex-wrap items-center gap-6">
        <a routerLink="/contact" track="startup-models" class="btn btn-primary">Free Consultation</a>
        <a routerLink="/engagement-models" class="link">Compare the models</a>
      </p>
    </section>

    @if (data(); as d) {
      @if (d.faqs.items.length) {
        <section class="bg-mist" aria-labelledby="faq-title">
          <div class="wrap section grid gap-10 lg:grid-cols-[1fr_1.8fr]">
            <h2 id="faq-title">Questions founders ask us</h2>
            <app-faq-list [items]="d.faqs.items" />
          </div>
        </section>
      }
      @if (d.posts.items.length) {
        <section class="wrap section" aria-labelledby="posts-title">
          <h2 id="posts-title">Worth reading before you start</h2>
          <app-post-list class="mt-10 block" [items]="d.posts.items" />
          <p class="mt-10">Related services:
            @for (r of related; track r.path; let last = $last) {
              <a [routerLink]="r.path" class="link">{{ r.label }}</a>{{ last ? '.' : ', ' }}
            }
          </p>
        </section>
      }
    }
    <div class="border-t border-line"><app-contact-section /></div>
  `,
})
export class StartupSolutionsPage {
  protected readonly values = VALUES;
  protected readonly commitments = COMMITMENTS;
  protected readonly stages = STAGES;
  protected readonly related = [
    { path: '/services/mvp-development', label: 'MVP development' },
    { path: '/services/ui-ux-design', label: 'UI/UX design' },
    { path: '/services/it-consulting', label: 'IT consulting' },
  ];
  readonly page = input.required<Loaded<Data>>();
  protected readonly data = computed(() => dataOf(this.page()));

  constructor() {
    const seo = inject(Seo);
    effect(() => {
      const faqs = this.data()?.faqs.items ?? [];
      seo.set({
        title: 'Startup IT solutions and product development',
        description: 'Design, engineering and technical advice for startups at the seed, expansion and scale stages.',
        path: '/startup-solutions',
        crumbs: [{ name: 'Startup Solutions', path: '/startup-solutions' }],
        jsonLd: faqs.length
          ? [{
              '@type': 'FAQPage',
              mainEntity: faqs.map((f) => ({
                '@type': 'Question',
                name: f.question,
                acceptedAnswer: { '@type': 'Answer', text: f.answer },
              })),
            }]
          : [],
      });
    });
  }
}
