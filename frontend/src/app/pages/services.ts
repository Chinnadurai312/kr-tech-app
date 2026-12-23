import { Component, inject } from '@angular/core';
import { Seo } from '../core/seo';
import { CtaBand } from '../shared/cta-band';
import { PageIntro } from '../shared/page-intro';
import { ServiceDirectory } from '../shared/sections';

@Component({
  imports: [PageIntro, ServiceDirectory, CtaBand],
  template: `
    <app-page-intro heading="Services" text="Take one service or combine several. We will tell you which ones you do not need." />
    <div class="wrap section"><app-service-directory [detailed]="true" /></div>
    <app-cta-band place="services" />
  `,
})
export class ServicesPage {
  constructor() {
    inject(Seo).set({
      title: 'Services',
      description: 'Software development, cloud, data, AI, design, security and support services from KR Tech Solutions.',
      path: '/services',
      crumbs: [{ name: 'Services', path: '/services' }],
    });
  }
}
