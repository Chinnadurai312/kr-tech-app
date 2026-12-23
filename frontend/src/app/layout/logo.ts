import { Component, input } from '@angular/core';

/** Hexagon mark and stacked wordmark, as on the poster. */
@Component({
  selector: 'app-logo',
  host: { class: 'inline-flex items-center gap-2.5' },
  template: `
    <svg viewBox="0 0 32 36" class="h-10 w-9 shrink-0" aria-hidden="true">
      <path d="M16 0 31 8.5v19L16 36 1 27.5v-19z" [attr.fill]="inverse() ? '#fff' : 'var(--color-navy)'" />
      <text x="16" y="23.5" text-anchor="middle" font-family="var(--font-condensed)" font-weight="700" font-size="14"
        [attr.fill]="inverse() ? 'var(--color-navy)' : '#fff'">KR</text>
    </svg>
    <span class="flex flex-col leading-none">
      <span class="font-condensed text-[1.6rem] font-bold tracking-wide" [class]="inverse() ? 'text-white' : 'text-navy'">KR TECH</span>
      <span class="mt-0.5 font-condensed text-[0.68rem] font-medium tracking-[0.46em]" [class]="inverse() ? 'text-sky' : 'text-brand'">SOLUTIONS</span>
    </span>
  `,
})
export class Logo {
  readonly inverse = input(false);
}
