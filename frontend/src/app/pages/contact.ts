import { Component, inject } from '@angular/core';
import { Seo } from '../core/seo';
import { ContactDetails } from '../shared/contact-details';
import { ContactForm } from '../shared/contact-form';

@Component({
  imports: [ContactDetails, ContactForm],
  template: `
    <div class="wrap section grid gap-14 lg:grid-cols-[1fr_1.4fr]">
      <div>
        <h1>Book a free consultation</h1>
        <p class="lead mt-6">Tell us what you are working on and what is in the way. A few sentences are enough.</p>
        <h2 class="mt-12 text-xl sm:text-xl">What happens next</h2>
        <ol class="mt-3 list-decimal space-y-2 pl-5 text-slate">
          <li>We read your message and reply by email.</li>
          <li>We arrange a call to understand your goals.</li>
          <li>You receive our view of the next step, in writing.</li>
        </ol>
        <h2 class="mt-10 text-xl sm:text-xl">Contact details</h2>
        <app-contact-details class="mt-3 block" />
      </div>
      <section aria-label="Contact form"><app-contact-form /></section>
    </div>
  `,
})
export class ContactPage {
  constructor() {
    inject(Seo).set({
      title: 'Contact us for a free consultation',
      description: 'Tell KR Tech Solutions about your project and arrange a free consultation.',
      path: '/contact',
      crumbs: [{ name: 'Contact', path: '/contact' }],
    });
  }
}
