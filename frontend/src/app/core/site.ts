import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, firstValueFrom, of } from 'rxjs';
import type { SiteBootstrap } from '../contracts';
import { Api } from './api';

const EMPTY: SiteBootstrap = {
  settings: {
    company_name: 'KR Tech Solutions',
    tagline: '',
    description: '',
    phone: null,
    sales_email: null,
    careers_email: null,
    locations: [],
    social_links: [],
    statistics: [],
  },
  service_categories: [],
  services: [],
  industries: [],
  turnstile_site_key: null,
};

/** Company details and navigation shared by every page. */
@Injectable({ providedIn: 'root' })
export class Site {
  private readonly api = inject(Api);
  readonly data = signal(EMPTY);
  readonly settings = computed(() => this.data().settings);
  readonly industries = computed(() => this.data().industries);
  readonly groups = computed(() =>
    this.data()
      .service_categories.map((c) => ({ ...c, services: this.data().services.filter((s) => s.category_slug === c.slug) }))
      .filter((c) => c.services.length),
  );

  /** Keeps the site usable, without menus, if the API is down. */
  async load() {
    this.data.set(await firstValueFrom(this.api.site().pipe(catchError(() => of(EMPTY)))));
  }

  title(list: 'services' | 'industries', slug: string) {
    return this.data()[list].find((x) => x.slug === slug)?.title ?? slug;
  }
}

/** Values in [brackets] have not been filled in yet, so they are shown but never linked. */
export const isPlaceholder = (value: string | null | undefined) => !!value?.startsWith('[');
