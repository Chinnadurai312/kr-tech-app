import { Component, inject } from '@angular/core';
import { Seo } from '../core/seo';
import { CtaBand } from '../shared/cta-band';
import { PageIntro } from '../shared/page-intro';
import { ModelRows } from '../shared/sections';

@Component({
  imports: [PageIntro, ModelRows, CtaBand],
  template: `
    <app-page-intro heading="Engagement models" text="Four ways to work with us. You can start with one and move to another as your needs change." />
    <div class="wrap section">
      <app-model-rows [detailed]="true" />
      <h2 class="mt-16">How to choose</h2>
      <div class="prose mt-5">
        <p>If you can describe the finished result in detail, a fixed scope is simple and predictable. If you expect to learn as you go, a dedicated team will cost you fewer change requests.</p>
        <p>Choose a hybrid setup when conversations in person will save time. Choose build-operate-transfer when you know the team should become yours.</p>
      </div>
    </div>
    <app-cta-band heading="Unsure which one fits?" text="Tell us about the work. We will recommend a model and explain why." place="engagement" />
  `,
})
export class EngagementPage {
  constructor() {
    inject(Seo).set({
      title: 'Engagement models',
      description: 'Dedicated team, fixed scope, hybrid, or build-operate-transfer: compare ways to work with KR Tech Solutions.',
      path: '/engagement-models',
      crumbs: [{ name: 'Engagement models', path: '/engagement-models' }],
    });
  }
}
