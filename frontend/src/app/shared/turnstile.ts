import { afterNextRender, Component, type ElementRef, inject, type OnDestroy, output, viewChild } from '@angular/core';
import { Site } from '../core/site';

interface TurnstileApi {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  reset(id: string): void;
  remove(id: string): void;
}
const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let loading: Promise<TurnstileApi> | undefined;

const loadScript = () =>
  (loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => resolve((window as unknown as { turnstile: TurnstileApi }).turnstile);
    script.onerror = () => {
      loading = undefined;
      reject(new Error('Turnstile did not load'));
    };
    document.head.appendChild(script);
  }));

/** Spam check. Shows nothing when no site key is configured. */
@Component({
  selector: 'app-turnstile',
  template: `<div #box></div>`,
})
export class Turnstile implements OnDestroy {
  private readonly key = inject(Site).data().turnstile_site_key;
  private readonly box = viewChild.required<ElementRef<HTMLElement>>('box');
  private api?: TurnstileApi;
  private widget?: string;
  readonly token = output<string | null>();

  constructor() {
    afterNextRender(async () => {
      if (!this.key) return;
      this.api = await loadScript();
      this.widget = this.api.render(this.box().nativeElement, {
        sitekey: this.key,
        callback: (token: string) => this.token.emit(token),
        'expired-callback': () => this.token.emit(null),
      });
    });
  }
  /** A token works once, so ask for a new one after a failed attempt. */
  reset() {
    this.token.emit(null);
    if (this.widget) this.api?.reset(this.widget);
  }
  ngOnDestroy() {
    if (this.widget) this.api?.remove(this.widget);
  }
}
