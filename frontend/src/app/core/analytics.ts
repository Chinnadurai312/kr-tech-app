import { isPlatformBrowser } from '@angular/common';
import { Directive, HostListener, inject, Injectable, InjectionToken, input, PLATFORM_ID, signal } from '@angular/core';

export type AnalyticsEvent = 'consultation_click' | 'lead_submitted' | 'application_submitted';

/**
 * Connect a tool by providing ANALYTICS_PROVIDER in app.config.ts. `start` runs only after
 * consent. With no provider, nothing is loaded and no consent banner is shown.
 */
export interface AnalyticsProvider {
  start(): void;
  track(event: AnalyticsEvent, detail: Record<string, string>): void;
}
export const ANALYTICS_PROVIDER = new InjectionToken<AnalyticsProvider | null>('ANALYTICS_PROVIDER', {
  providedIn: 'root',
  factory: () => null,
});

const CONSENT_KEY = 'krtech-analytics-consent';
const UTM_KEY = 'krtech-utm';

@Injectable({ providedIn: 'root' })
export class Analytics {
  private readonly provider = inject(ANALYTICS_PROVIDER);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private started = false;
  readonly askConsent = signal(false);

  init() {
    if (!this.browser) return;
    this.rememberCampaign();
    if (!this.provider) return;
    const saved = localStorage.getItem(CONSENT_KEY);
    if (saved === 'yes') this.start();
    else if (saved !== 'no') this.askConsent.set(true);
  }

  answer(yes: boolean) {
    localStorage.setItem(CONSENT_KEY, yes ? 'yes' : 'no');
    this.askConsent.set(false);
    if (yes) this.start();
  }

  track(event: AnalyticsEvent, detail: Record<string, string> = {}) {
    if (this.started) this.provider?.track(event, detail);
  }

  /** Campaign labels from the link that brought the visitor here, for this tab only. */
  campaign(): Record<string, string> {
    if (!this.browser) return {};
    try {
      return JSON.parse(sessionStorage.getItem(UTM_KEY) ?? '{}');
    } catch {
      return {};
    }
  }

  private start() {
    if (this.started) return;
    this.started = true;
    this.provider?.start();
  }

  private rememberCampaign() {
    const utm = [...new URLSearchParams(location.search)]
      .filter(([k]) => /^utm_[a-z]{1,20}$/.test(k))
      .map(([k, v]) => [k, v.slice(0, 200)]);
    if (utm.length) sessionStorage.setItem(UTM_KEY, JSON.stringify(Object.fromEntries(utm)));
  }
}

/** Adds an analytics event to a link: <a routerLink="/contact" track="hero"> */
@Directive({ selector: 'a[track]' })
export class TrackConsultation {
  private readonly analytics = inject(Analytics);
  readonly track = input.required<string>();

  @HostListener('click') protected onClick() {
    this.analytics.track('consultation_click', { place: this.track() });
  }
}
