import { Component, inject } from '@angular/core';
import { VALUES } from '../content';
import { Seo } from '../core/seo';
import { CtaBand } from '../shared/cta-band';
import { PageIntro } from '../shared/page-intro';
import { ProcessSteps, StatStrip } from '../shared/sections';

@Component({
  imports: [PageIntro, StatStrip, ProcessSteps, CtaBand],
  template: `
    <app-page-intro heading="About KR Tech Solutions" text="We are an IT services company that helps startups and growing businesses design, build and scale digital products." />
    <app-stat-strip />
    <section class="wrap section grid gap-10 lg:grid-cols-[1fr_1.6fr]" aria-labelledby="believe-title">
      <h2 id="believe-title">What we believe</h2>
      <div class="prose">
        <p>Software is worth building when it changes something for the people who use it. So we begin with those people, and we judge our work by what they can do afterwards.</p>
        <p>We prefer small steps to grand plans, plain language to jargon, and an early disagreement to a late surprise. When we are not the right team for a job, we say so.</p>
      </div>
    </section>
    <section class="bg-mist" aria-labelledby="values-title">
      <div class="wrap section">
        <h2 id="values-title">How we behave</h2>
        <ul class="mt-10 grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          @for (v of values; track v.title) { <li><h3>{{ v.title }}</h3><p class="mt-2 text-slate">{{ v.text }}</p></li> }
        </ul>
      </div>
    </section>
    <section class="wrap section" aria-labelledby="process-title">
      <h2 id="process-title">How a project runs</h2>
      <app-process-steps class="mt-12 block" />
    </section>
    <app-cta-band place="about" />
  `,
})
export class AboutPage {
  protected readonly values = VALUES;
  constructor() {
    inject(Seo).set({
      title: 'About us',
      description: 'What KR Tech Solutions believes, how we behave and how a project with us runs.',
      path: '/about',
      crumbs: [{ name: 'About', path: '/about' }],
    });
  }
}
