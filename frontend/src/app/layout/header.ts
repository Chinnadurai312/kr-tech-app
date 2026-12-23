import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { TrackConsultation } from '../core/analytics';
import { Site } from '../core/site';
import { Logo } from './logo';

type Menu = 'services' | 'industries' | 'company';

const COMPANY = [
  { path: '/about', label: 'About' },
  { path: '/engagement-models', label: 'Engagement models' },
  { path: '/careers', label: 'Careers' },
  { path: '/blog', label: 'Blog' },
];

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, Logo, TrackConsultation],
  host: {
    class: 'sticky top-0 z-30 block border-b border-line bg-white',
    '(document:keydown.escape)': 'closeAndRefocus()',
    '(document:click)': 'onOutside($event)',
    '(focusout)': 'onFocusOut($event)',
  },
  template: `
    <div class="wrap flex h-18 items-center justify-between gap-6">
      <a routerLink="/" class="rounded" aria-label="KR Tech Solutions, home"><app-logo /></a>

      <nav aria-label="Main" class="hidden items-center gap-1 lg:flex">
        <button type="button" class="nav-item" aria-controls="menu-services" [attr.aria-expanded]="open() === 'services'" (click)="toggle('services', $event)">Services <span aria-hidden="true">▾</span></button>
        <button type="button" class="nav-item" aria-controls="menu-industries" [attr.aria-expanded]="open() === 'industries'" (click)="toggle('industries', $event)">Industries <span aria-hidden="true">▾</span></button>
        <a routerLink="/startup-solutions" routerLinkActive="text-brand-dark" ariaCurrentWhenActive="page" class="nav-item">Startup Solutions</a>
        <a routerLink="/work" routerLinkActive="text-brand-dark" ariaCurrentWhenActive="page" class="nav-item">Work</a>
        <button type="button" class="nav-item" aria-controls="menu-company" [attr.aria-expanded]="open() === 'company'" (click)="toggle('company', $event)">Company <span aria-hidden="true">▾</span></button>
      </nav>

      <div class="flex items-center gap-3">
        <a routerLink="/contact" track="header" class="btn btn-primary hidden sm:inline-flex">Free Consultation</a>
        <button type="button" class="btn btn-line lg:hidden" (click)="drawer.showModal()">Menu</button>
      </div>
    </div>

    <div id="menu-services" [hidden]="open() !== 'services'" class="absolute inset-x-0 top-full max-h-[80vh] overflow-y-auto border-b border-line bg-white shadow-lg">
      <div class="wrap grid grid-cols-4 gap-8 py-10">
        @for (group of site.groups(); track group.slug) {
          <div>
            <p class="font-display text-lg font-semibold">{{ group.title }}</p>
            <ul class="mt-3 space-y-1">
              @for (s of group.services; track s.slug) {
                <li><a [routerLink]="['/services', s.slug]" class="block rounded py-1.5 text-slate hover:text-brand-dark hover:underline">{{ s.title }}</a></li>
              }
            </ul>
          </div>
        }
        <p class="col-span-full border-t border-line pt-5"><a routerLink="/services" class="link">All services</a></p>
      </div>
    </div>
    <div id="menu-industries" [hidden]="open() !== 'industries'" class="absolute inset-x-0 top-full border-b border-line bg-white shadow-lg">
      <ul class="wrap grid grid-cols-3 gap-x-8 gap-y-5 py-10">
        @for (i of site.industries(); track i.slug) {
          <li>
            <a [routerLink]="['/industries', i.slug]" class="group block rounded">
              <span class="font-semibold group-hover:text-brand-dark group-hover:underline">{{ i.title }}</span>
              <span class="mt-1 block text-sm text-slate">{{ i.summary }}</span>
            </a>
          </li>
        }
      </ul>
    </div>
    <div id="menu-company" [hidden]="open() !== 'company'" class="absolute inset-x-0 top-full border-b border-line bg-white shadow-lg">
      <ul class="wrap flex gap-10 py-8">
        @for (c of company; track c.path) {
          <li><a [routerLink]="c.path" class="rounded font-semibold hover:text-brand-dark hover:underline">{{ c.label }}</a></li>
        }
      </ul>
    </div>

    <dialog #drawer aria-label="Menu" class="m-0 ml-auto h-dvh max-h-none w-full max-w-md overflow-y-auto bg-white p-5 text-ink backdrop:bg-ink/50">
      <div class="flex items-center justify-between">
        <app-logo />
        <button type="button" class="btn btn-line" (click)="drawer.close()">Close</button>
      </div>
      <nav aria-label="Mobile" class="mt-6 divide-y divide-line border-y border-line text-lg">
        <details>
          <summary class="py-4 font-semibold">Services</summary>
          @for (group of site.groups(); track group.slug) {
            <p class="mt-2 pl-4 text-sm font-semibold text-slate">{{ group.title }}</p>
            <ul class="pb-3 pl-4">
              @for (s of group.services; track s.slug) {
                <li><a [routerLink]="['/services', s.slug]" class="block py-2">{{ s.title }}</a></li>
              }
            </ul>
          }
        </details>
        <details>
          <summary class="py-4 font-semibold">Industries</summary>
          <ul class="pb-3 pl-4">
            @for (i of site.industries(); track i.slug) {
              <li><a [routerLink]="['/industries', i.slug]" class="block py-2">{{ i.title }}</a></li>
            }
          </ul>
        </details>
        <a routerLink="/startup-solutions" class="block py-4 font-semibold">Startup Solutions</a>
        <a routerLink="/work" class="block py-4 font-semibold">Work</a>
        @for (c of company; track c.path) {
          <a [routerLink]="c.path" class="block py-4 font-semibold">{{ c.label }}</a>
        }
      </nav>
      <a routerLink="/contact" track="mobile-menu" class="btn btn-primary mt-6 w-full">Free Consultation</a>
    </dialog>
  `,
  styles: `
    .nav-item { min-height: 2.75rem; display: inline-flex; align-items: center; gap: 0.35rem; padding: 0 0.85rem; border-radius: 0.375rem; font-weight: 600; }
    .nav-item:hover, .nav-item[aria-expanded="true"] { background: var(--color-mist); }
  `,
})
export class SiteHeader {
  protected readonly site = inject(Site);
  protected readonly company = COMPANY;
  protected readonly open = signal<Menu | null>(null);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly drawer = viewChild.required<ElementRef<HTMLDialogElement>>('drawer');
  private trigger: HTMLElement | null = null;

  constructor() {
    inject(Router)
      .events.pipe(filter((e) => e instanceof NavigationStart), takeUntilDestroyed())
      .subscribe(() => {
        this.open.set(null);
        const drawer = this.drawer().nativeElement;
        if (drawer.open) drawer.close();
      });
  }

  protected toggle(menu: Menu, event: Event) {
    this.trigger = event.currentTarget as HTMLElement;
    this.open.update((current) => (current === menu ? null : menu));
  }
  protected closeAndRefocus() {
    if (!this.open()) return;
    this.open.set(null);
    this.trigger?.focus();
  }
  protected onOutside(event: Event) {
    if (!this.host.contains(event.target as Node)) this.open.set(null);
  }
  protected onFocusOut(event: FocusEvent) {
    if (event.relatedTarget && !this.host.contains(event.relatedTarget as Node)) this.open.set(null);
  }
}
