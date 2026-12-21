import { Component, computed, effect, inject, input } from '@angular/core';
import { Seo } from '../core/seo';
import { PageIntro } from '../shared/page-intro';

const DOCS = {
  privacy: {
    title: 'Privacy policy',
    intro: 'What we collect through this website, why, and the choices you have.',
    sections: [
      ['Who we are', 'KR Tech Solutions, [registered company name and address], is responsible for the personal data collected through this website. Contact us at [privacy contact email].'],
      ['What we collect', 'When you use the contact form, we store the details you enter, the page you sent them from, and any campaign labels in the link that brought you here. When you apply for a role, we store your details and your resume. To limit abuse of our forms, we also keep a scrambled form of your network address for a short time.'],
      ['Why we use it', 'We use contact details to reply to you and to discuss possible work. We use applications to consider you for a role. We do not sell personal data.'],
      ['Who helps us process it', 'We use service providers for hosting, database storage, email delivery and spam protection. They process data on our behalf. [List the providers in use and where they store data.]'],
      ['How long we keep it', '[State how long enquiries and job applications are kept.]'],
      ['Analytics', 'Analytics tools load only if you agree. You can refuse and still use the whole site.'],
      ['Your rights', 'Depending on where you live, you may ask for a copy of your data, a correction, or its deletion. Write to [privacy contact email].'],
    ],
  },
  terms: {
    title: 'Terms of use',
    intro: 'The rules for using this website. Client work is covered by a separate contract.',
    sections: [
      ['Using this website', 'You may read and share pages from this site. Please do not try to disrupt it, gain unauthorised access, or send unlawful or misleading content through its forms.'],
      ['Content', 'The text, design and graphics belong to KR Tech Solutions unless stated otherwise. Ask us before you reuse them commercially.'],
      ['No professional advice', 'Articles give general information. They are not advice for your specific situation.'],
      ['Links', 'We may link to other websites. We are not responsible for their content.'],
      ['Liability', '[Liability terms, to be confirmed by a legal adviser.]'],
      ['Governing law', '[Country or state whose law applies.]'],
    ],
  },
};

@Component({
  imports: [PageIntro],
  template: `
    <app-page-intro [heading]="content().title" [text]="content().intro" />
    <div class="wrap section"><div class="prose">
      @for (s of content().sections; track s[0]) { <h2>{{ s[0] }}</h2><p>{{ s[1] }}</p> }
    </div></div>
  `,
})
export class LegalPage {
  readonly doc = input.required<keyof typeof DOCS>();
  protected readonly content = computed(() => DOCS[this.doc()]);
  constructor() {
    const seo = inject(Seo);
    effect(() => {
      const { title, intro } = this.content();
      seo.set({ title, description: intro, path: `/${this.doc()}`, crumbs: [{ name: title, path: `/${this.doc()}` }] });
    });
  }
}
