import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Site } from '../core/site';
import { ContactDetails } from '../shared/contact-details';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, ContactDetails],
  template: `
    <footer class="bg-ink text-white">
      <div class="wrap grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_2fr_1fr_1fr]">
        <div>
          <p class="font-display text-2xl font-semibold">{{ site.settings().company_name }}</p>
          <p class="mt-3 max-w-xs text-white/80">{{ site.settings().description }}</p>
          <app-contact-details class="mt-6 block" />
        </div>
        <nav aria-label="Services">
          <h2 class="text-base sm:text-base">Services</h2>
          <ul class="mt-4 gap-x-8 sm:columns-2">
            @for (s of site.data().services; track s.slug) {
              <li><a [routerLink]="['/services', s.slug]" class="foot">{{ s.title }}</a></li>
            }
          </ul>
        </nav>
        <nav aria-label="Industries">
          <h2 class="text-base sm:text-base">Industries</h2>
          <ul class="mt-4">
            @for (i of site.industries(); track i.slug) {
              <li><a [routerLink]="['/industries', i.slug]" class="foot">{{ i.title }}</a></li>
            }
          </ul>
        </nav>
        <nav aria-label="Company">
          <h2 class="text-base sm:text-base">Company</h2>
          <ul class="mt-4">
            @for (l of links; track l.path) {
              <li><a [routerLink]="l.path" class="foot">{{ l.label }}</a></li>
            }
          </ul>
        </nav>
      </div>
      <div class="border-t border-white/20">
        <div class="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-6 text-sm">
          <p>© {{ year }} {{ site.settings().company_name }}</p>
          <ul class="flex flex-wrap gap-6">
            @for (s of site.settings().social_links; track s.url) {
              <li><a [href]="s.url" rel="noopener" class="foot">{{ s.label }}</a></li>
            }
            <li><a routerLink="/privacy" class="foot">Privacy</a></li>
            <li><a routerLink="/terms" class="foot">Terms</a></li>
          </ul>
        </div>
      </div>
    </footer>
  `,
  styles: `
    .foot { display: inline-block; padding: 0.3rem 0; color: rgb(255 255 255 / 0.85); }
    .foot:hover { color: white; text-decoration: underline; }
  `,
})
export class SiteFooter {
  protected readonly site = inject(Site);
  protected readonly year = new Date().getFullYear();
  protected readonly links = [
    { path: '/about', label: 'About' },
    { path: '/startup-solutions', label: 'Startup Solutions' },
    { path: '/work', label: 'Work' },
    { path: '/engagement-models', label: 'Engagement models' },
    { path: '/careers', label: 'Careers' },
    { path: '/blog', label: 'Blog' },
    { path: '/contact', label: 'Contact' },
  ];
}
