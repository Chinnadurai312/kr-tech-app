import { Component } from '@angular/core';

@Component({
  selector: 'app-logo',
  host: { class: 'inline-flex items-center gap-2.5' },
  template: `
    <svg viewBox="0 0 32 32" class="size-8 shrink-0" aria-hidden="true">
      <rect width="32" height="32" rx="6" fill="var(--color-pine)" />
      <path d="M7 25v-6h6v-6h6V7h6v18z" fill="var(--color-marigold)" />
    </svg>
    <span class="font-display text-xl font-bold tracking-tight">KR Tech Solutions</span>
  `,
})
export class Logo {}
