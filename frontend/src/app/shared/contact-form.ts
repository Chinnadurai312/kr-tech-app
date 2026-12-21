import { Component, inject, signal, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { BUDGETS, type LeadInput, leadSchema } from '../contracts';
import { Analytics } from '../core/analytics';
import { Api } from '../core/api';
import { Site } from '../core/site';
import { fieldErrors, formState } from './form-state';
import { Turnstile } from './turnstile';

@Component({
  selector: 'app-contact-form',
  imports: [ReactiveFormsModule, RouterLink, Turnstile],
  template: `
    @if (state.status() === 'sent') {
      <div data-success tabindex="-1" role="status" class="rounded-card border-2 border-pine bg-mist p-8 text-ink">
        <h3 class="text-2xl">Thank you. Your message is with us.</h3>
        <p class="mt-3">We will read it and reply by email to arrange a conversation.</p>
      </div>
    } @else {
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="text-ink">
        <fieldset [disabled]="!state.ready()" class="grid gap-5 sm:grid-cols-2">
          <legend class="sr-only">Your details</legend>
          @for (f of fields; track f.key) {
            <div>
              <label [for]="'lead-' + f.key" class="label">{{ f.label }}{{ f.required ? '' : ' (optional)' }}</label>
              <input [id]="'lead-' + f.key" [type]="f.type" [formControlName]="f.key" [autocomplete]="f.autocomplete" class="field"
                [attr.aria-required]="f.required || null" [attr.aria-invalid]="!!state.errors()[f.key]"
                [attr.aria-describedby]="state.errors()[f.key] ? 'lead-' + f.key + '-error' : null" />
              @if (state.errors()[f.key]; as e) { <p class="error" [id]="'lead-' + f.key + '-error'">{{ e }}</p> }
            </div>
          }
          <div>
            <label for="lead-service" class="label">Service of interest (optional)</label>
            <select id="lead-service" formControlName="service" class="field">
              <option value="">Not sure yet</option>
              @for (s of site.data().services; track s.slug) { <option [value]="s.title">{{ s.title }}</option> }
            </select>
          </div>
          <div class="sm:col-span-2">
            <label for="lead-budget" class="label">Budget range (optional)</label>
            <select id="lead-budget" formControlName="budget" class="field">
              <option value="">Choose a range</option>
              @for (b of budgets; track b) { <option [value]="b">{{ b }}</option> }
            </select>
          </div>
          <div class="sm:col-span-2">
            <label for="lead-message" class="label">What would you like to build or fix?</label>
            <textarea id="lead-message" formControlName="message" rows="5" class="field" aria-required="true"
              [attr.aria-invalid]="!!state.errors()['message']" [attr.aria-describedby]="state.errors()['message'] ? 'lead-message-error' : null"></textarea>
            @if (state.errors()['message']; as e) { <p class="error" id="lead-message-error">{{ e }}</p> }
          </div>
          <div class="sm:col-span-2">
            <div class="flex items-start gap-3">
              <input id="lead-consent" type="checkbox" formControlName="consent" class="mt-0.5 size-6 shrink-0 accent-pine" aria-required="true"
                [attr.aria-invalid]="!!state.errors()['consent']" [attr.aria-describedby]="state.errors()['consent'] ? 'lead-consent-error' : null" />
              <label for="lead-consent">I agree that KR Tech Solutions may use these details to reply to me, as the <a routerLink="/privacy" class="link">privacy policy</a> describes.</label>
            </div>
            @if (state.errors()['consent']; as e) { <p class="error" id="lead-consent-error">{{ e }}</p> }
          </div>
          <div class="absolute -left-[9999px]" aria-hidden="true">
            <label for="lead-website">Leave this empty</label>
            <input id="lead-website" type="text" formControlName="website" tabindex="-1" autocomplete="off" />
          </div>
          <app-turnstile class="sm:col-span-2" (token)="token.set($event)" />
          <div class="sm:col-span-2">
            @if (state.failure(); as message) { <p role="alert" class="error mb-4 text-base">{{ message }}</p> }
            <button type="submit" class="btn btn-dark w-full sm:w-auto" [disabled]="state.status() === 'sending'">
              {{ state.status() === 'sending' ? 'Sending…' : 'Request a consultation' }}
            </button>
          </div>
        </fieldset>
      </form>
    }
  `,
})
export class ContactForm {
  private readonly api = inject(Api);
  private readonly analytics = inject(Analytics);
  private readonly router = inject(Router);
  private readonly turnstile = viewChild(Turnstile);
  protected readonly site = inject(Site);
  protected readonly budgets = BUDGETS;
  protected readonly token = signal<string | null>(null);
  protected readonly fields = [
    { key: 'name', label: 'Full name', type: 'text', autocomplete: 'name', required: true },
    { key: 'email', label: 'Work email', type: 'email', autocomplete: 'email', required: true },
    { key: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel', required: false },
    { key: 'company', label: 'Company', type: 'text', autocomplete: 'organization', required: false },
    { key: 'country', label: 'Country', type: 'text', autocomplete: 'country-name', required: false },
  ] as const;

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: '', email: '', phone: '', company: '', country: '', service: '', budget: '', message: '', consent: false, website: '',
  });
  protected readonly state = formState(this.form, () => fieldErrors(leadSchema, this.form.getRawValue()));

  protected async submit() {
    const sent = await this.state.submit(() =>
      firstValueFrom(
        this.api.sendLead({
          ...(this.form.getRawValue() as LeadInput & { website: string }),
          source_page: this.router.url.split('?')[0],
          utm: this.analytics.campaign(),
          turnstile_token: this.token(),
        }),
      ),
    );
    if (sent) this.analytics.track('lead_submitted');
    else if (this.state.failure()) this.turnstile()?.reset();
  }
}
