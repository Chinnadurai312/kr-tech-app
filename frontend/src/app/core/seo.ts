import { DOCUMENT, inject, Injectable, InjectionToken } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { isPlaceholder, Site } from './site';

export const SITE_ORIGIN = new InjectionToken<string>('SITE_ORIGIN', {
  providedIn: 'root',
  factory: () => inject(DOCUMENT).location.origin,
});

export interface PageMeta {
  title: string;
  description: string;
  /** Path without query string. */
  path: string;
  image?: string | null;
  type?: 'website' | 'article';
  noindex?: boolean;
  /** Breadcrumb trail after Home. */
  crumbs?: { name: string; path: string }[];
  jsonLd?: Record<string, unknown>[];
}

@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly doc = inject(DOCUMENT);
  private readonly meta = inject(Meta);
  private readonly titles = inject(Title);
  private readonly site = inject(Site);
  readonly origin = inject(SITE_ORIGIN);

  set(page: PageMeta) {
    const company = this.site.settings().company_name;
    const title = page.title.includes(company) ? page.title : `${page.title} | ${company}`;
    const url = this.origin + page.path;

    this.titles.setTitle(title);
    this.meta.updateTag({ name: 'description', content: page.description });
    this.meta.updateTag({ name: 'robots', content: page.noindex ? 'noindex' : 'index, follow' });
    for (const [property, content] of Object.entries({
      'og:title': title,
      'og:description': page.description,
      'og:url': url,
      'og:type': page.type ?? 'website',
      'og:site_name': company,
    })) {
      this.meta.updateTag({ property, content });
    }
    if (page.image) this.meta.updateTag({ property: 'og:image', content: page.image });
    else this.meta.removeTag('property="og:image"');
    this.meta.updateTag({ name: 'twitter:card', content: page.image ? 'summary_large_image' : 'summary' });

    let canonical = this.doc.head.querySelector<HTMLLinkElement>('link[rel=canonical]');
    if (!canonical) {
      canonical = this.doc.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      this.doc.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);

    this.setJsonLd([
      this.organization(),
      ...(page.crumbs ? [this.breadcrumbs(page.crumbs)] : []),
      ...(page.jsonLd ?? []),
    ]);
  }

  private setJsonLd(items: Record<string, unknown>[]) {
    this.doc.head.querySelector('#json-ld')?.remove();
    const script = this.doc.createElement('script');
    script.id = 'json-ld';
    script.type = 'application/ld+json';
    const graph = { '@context': 'https://schema.org', '@graph': items };
    // Escaping "<" keeps content from closing the script element.
    script.textContent = JSON.stringify(graph).replace(/</g, '\\u003c');
    this.doc.head.appendChild(script);
  }

  organization() {
    const s = this.site.settings();
    const real = (v: string | null) => (v && !isPlaceholder(v) ? v : undefined);
    return {
      '@type': 'Organization',
      '@id': `${this.origin}/#organization`,
      name: s.company_name,
      url: this.origin,
      logo: `${this.origin}/favicon.svg`,
      description: s.description || undefined,
      email: real(s.sales_email),
      telephone: real(s.phone),
      sameAs: s.social_links.length ? s.social_links.map((l) => l.url) : undefined,
    };
  }

  private breadcrumbs(crumbs: { name: string; path: string }[]) {
    return {
      '@type': 'BreadcrumbList',
      itemListElement: [{ name: 'Home', path: '/' }, ...crumbs].map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        item: this.origin + c.path,
      })),
    };
  }
}
