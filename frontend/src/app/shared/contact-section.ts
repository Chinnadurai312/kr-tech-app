import { Component } from '@angular/core';
import { ContactDetails } from './contact-details';
import { ContactForm } from './contact-form';

@Component({
  selector: 'app-contact-section',
  imports: [ContactDetails, ContactForm],
  template: `
    <section id="contact" class="wrap section grid gap-12 lg:grid-cols-[1fr_1.4fr]" aria-labelledby="contact-title">
      <div>
        <h2 id="contact-title">Talk to us about your project</h2>
        <p class="lead mt-5">Tell us where you are and what is in the way. A few sentences are enough to start.</p>
        <app-contact-details class="mt-8 block" />
      </div>
      @defer (on viewport; hydrate on idle) {
        <app-contact-form />
      } @placeholder {
        <div class="min-h-[44rem]"></div>
      }
    </section>
  `,
})
export class ContactSection {}
