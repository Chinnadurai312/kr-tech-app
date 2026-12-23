import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { fromText, toText } from './admin/record-editor';
import { SETTINGS_FIELDS, slugify } from './admin/fields';
import { Analytics, ANALYTICS_PROVIDER } from './core/analytics';
import { Seo } from './core/seo';
import { ContactForm } from './shared/contact-form';

const settle = () => new Promise((r) => setTimeout(r, 0));

describe('ContactForm', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(withInterceptors([])), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(ContactForm);
    const el = fixture.nativeElement as HTMLElement;
    const fill = (id: string, value: string) => {
      const input = el.querySelector<HTMLInputElement>(`#lead-${id}`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    const submit = async () => {
      el.querySelector('form')!.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    const complete = () => {
      fill('name', 'Asha Rao');
      fill('email', 'asha@example.com');
      fill('message', 'We need a booking app.');
      el.querySelector<HTMLInputElement>('#lead-consent')!.click();
    };
    return { fixture, el, fill, submit, complete, http: TestBed.inject(HttpTestingController) };
  }

  it('shows linked errors and sends nothing when empty', async () => {
    const { fixture, el, submit, http } = setup();
    await fixture.whenStable();
    await submit();
    expect(el.querySelector('#lead-email')!.getAttribute('aria-describedby')).toBe('lead-email-error');
    expect(el.querySelectorAll('.error')).toHaveLength(4);
    http.expectNone('/api/v1/leads');
  });

  it('sends once, keeps values after a failure, then confirms', async () => {
    const { fixture, el, submit, complete, http } = setup();
    await fixture.whenStable();
    complete();
    await submit();
    await submit();
    http.expectOne('/api/v1/leads').flush({ error: { code: 'x', message: 'Try later' } }, { status: 500, statusText: 'x' });
    await settle();
    await fixture.whenStable();
    expect(el.querySelector('[role=alert]')!.textContent).toContain('Try later');
    expect(el.querySelector<HTMLInputElement>('#lead-name')!.value).toBe('Asha Rao');

    await submit();
    http.expectOne('/api/v1/leads').flush({ ok: true });
    await settle();
    await fixture.whenStable();
    expect(el.textContent).toContain('Your message is with us');
  });
});

describe('Analytics', () => {
  it('loads and records nothing before consent', () => {
    localStorage.clear();
    const provider = { start: vi.fn(), track: vi.fn() };
    TestBed.configureTestingModule({ providers: [{ provide: ANALYTICS_PROVIDER, useValue: provider }] });
    const analytics = TestBed.inject(Analytics);
    analytics.init();
    analytics.track('lead_submitted');
    expect(analytics.askConsent()).toBe(true);
    expect(provider.start).not.toHaveBeenCalled();
    expect(provider.track).not.toHaveBeenCalled();
    analytics.answer(true);
    analytics.track('lead_submitted');
    expect(provider.start).toHaveBeenCalledTimes(1);
    expect(provider.track).toHaveBeenCalledTimes(1);
  });
});

describe('Seo', () => {
  it('escapes structured data and keeps one copy', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const seo = TestBed.inject(Seo);
    const page = { title: 'T', description: 'D', path: '/x', jsonLd: [{ name: '</script><b>' }] };
    seo.set(page);
    seo.set(page);
    const scripts = document.head.querySelectorAll('#json-ld');
    expect(scripts).toHaveLength(1);
    expect(scripts[0].textContent).not.toContain('</script>');
    expect(document.head.querySelectorAll('link[rel=canonical]')).toHaveLength(1);
  });
});

describe('admin helpers', () => {
  it('makes slugs', () => {
    expect(slugify('  Café & Co: Phase 2! ')).toBe('cafe-co-phase-2');
  });
  it('converts pairs both ways and keeps later separators', () => {
    const field = SETTINGS_FIELDS.find((f) => f.key === 'locations')!;
    const value = fromText(field, 'Main | 1 Road | City\n\n');
    expect(value).toEqual([{ label: 'Main', address: '1 Road | City' }]);
    expect(toText(field, value)).toBe('Main | 1 Road | City');
  });
});
