import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Session } from '../core/session';
import { Logo } from '../layout/logo';
import { CONTENT } from './fields';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo],
  template: `
    <div class="min-h-dvh bg-mist lg:grid lg:grid-cols-[16rem_1fr]">
      <header class="border-b border-line bg-white p-5 lg:border-b-0 lg:border-r">
        <a routerLink="/" class="rounded" aria-label="Open the website"><app-logo /></a>
        <nav aria-label="Admin" class="mt-6 flex flex-wrap gap-1 lg:flex-col">
          @for (l of links(); track l.path) {
            <a [routerLink]="l.path" routerLinkActive="bg-navy text-white hover:bg-navy" ariaCurrentWhenActive="page" class="rounded px-3 py-2 font-medium hover:bg-mist">{{ l.label }}</a>
          }
        </nav>
        <div class="mt-6 border-t border-line pt-4 text-sm">
          <p class="break-all">{{ session.user()?.email }}</p>
          <p class="text-slate">Role: {{ session.user()?.role }}</p>
          <button type="button" class="link mt-2" (click)="signOut()">Sign out</button>
        </div>
      </header>
      <main id="main" class="min-w-0 p-5 sm:p-10"><router-outlet /></main>
    </div>
  `,
})
export class AdminLayout {
  private readonly router = inject(Router);
  protected readonly session = inject(Session);
  protected readonly links = computed(() => {
    const content = Object.entries(CONTENT).map(([key, c]) => ({ path: `/admin/content/${key}`, label: c.label }));
    return this.session.user()?.role === 'admin'
      ? [
          { path: '/admin/leads', label: 'Leads' },
          { path: '/admin/applications', label: 'Applications' },
          ...content,
          { path: '/admin/settings', label: 'Site settings' },
        ]
      : content;
  });
  protected async signOut() {
    await this.session.signOut();
    await this.router.navigateByUrl('/admin/login');
  }
}
