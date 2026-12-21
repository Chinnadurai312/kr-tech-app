import { Component, inject, input, signal, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { applicationSchema, MAX_RESUME_BYTES } from '../contracts';
import { Analytics } from '../core/analytics';
import { Api } from '../core/api';
import { fieldErrors, formState } from './form-state';
import { Turnstile } from './turnstile';

@Component({
  selector: 'app-application-form',
  imports: [ReactiveFormsModule, RouterLink, Turnstile],
  template: `
    @if (state.status() === 'sent') {
      <div data-success tabindex="-1" role="status" class="rounded-card border-2 border-pine bg-mist p-8">
        <h3 class="text-2xl">Your application is in.</h3>
        <p class="mt-3">Thank you. We will review it and reply by email.</p>
      </div>
    } @else {
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <fieldset [disabled]="!state.ready()" class="grid gap-5">
          <legend class="sr-only">Your application</legend>
          @for (f of fields; track f.key) {
            <div>
              <label [for]="'apply-' + f.key" class="label">{{ f.label }}</label>
              <input [id]="'apply-' + f.key" [type]="f.type" [formControlName]="f.key" [autocomplete]="f.autocomplete" class="field"
                [attr.aria-invalid]="!!state.errors()[f.key]" [attr.aria-describedby]="state.errors()[f.key] ? 'apply-' + f.key + '-error' : null" />
              @if (state.errors()[f.key]; as e) { <p class="error" [id]="'apply-' + f.key + '-error'">{{ e }}</p> }
            </div>
          }
          <div>
            <label for="apply-resume" class="label">Resume</label>
            <p id="apply-resume-help" class="mt-1 text-sm text-slate">PDF or DOCX, up to 5 MB</p>
            <input id="apply-resume" type="file" accept=".pdf,.docx" class="field" (change)="pick($event)"
              [attr.aria-invalid]="!!state.errors()['resume']" [attr.aria-describedby]="state.errors()['resume'] ? 'apply-resume-help apply-resume-error' : 'apply-resume-help'" />
            @if (state.errors()['resume']; as e) { <p class="error" id="apply-resume-error">{{ e }}</p> }
          </div>
          <div>
            <label for="apply-note" class="label">Anything you would like to add? (optional)</label>
            <textarea id="apply-note" formControlName="cover_note" rows="4" class="field"></textarea>
          </div>
          <div>
            <div class="flex items-start gap-3">
              <input id="apply-consent" type="checkbox" formControlName="consent" class="mt-0.5 size-6 shrink-0 accent-pine"
                [attr.aria-invalid]="!!state.errors()['consent']" [attr.aria-describedby]="state.errors()['consent'] ? 'apply-consent-error' : null" />
              <label for="apply-consent">I agree that KR Tech Solutions may store these details to consider my application, as the <a routerLink="/privacy" class="link">privacy policy</a> describes.</label>
            </div>
            @if (state.errors()['consent']; as e) { <p class="error" id="apply-consent-error">{{ e }}</p> }
          </div>
          <div class="absolute -left-[9999px]" aria-hidden="true">
            <label for="apply-website">Leave this empty</label>
            <input id="apply-website" type="text" formControlName="website" tabindex="-1" autocomplete="off" />
          </div>
          <app-turnstile (token)="token.set($event)" />
          @if (state.failure(); as message) { <p role="alert" class="error text-base">{{ message }}</p> }
          <button type="submit" class="btn btn-dark justify-self-start" [disabled]="state.status() === 'sending'">
            {{ state.status() === 'sending' ? 'Sending…' : 'Send application' }}
          </button>
        </fieldset>
      </form>
    }
  `,
})
export class ApplicationForm {
  private readonly api = inject(Api);
  private readonly analytics = inject(Analytics);
  private readonly turnstile = viewChild(Turnstile);
  private resume: File | null = null;
  readonly slug = input.required<string>();
  protected readonly token = signal<string | null>(null);
  protected readonly fields = [
    { key: 'name', label: 'Full name', type: 'text', autocomplete: 'name' },
    { key: 'email', label: 'Email', type: 'email', autocomplete: 'email' },
    { key: 'phone', label: 'Phone (optional)', type: 'tel', autocomplete: 'tel' },
  ] as const;
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: '', email: '', phone: '', cover_note: '', consent: false, website: '',
  });
  protected readonly state = formState(this.form, () => this.validate());

  private validate() {
    const errors = fieldErrors(applicationSchema, { ...this.form.getRawValue(), job_slug: this.slug() });
    if (!this.resume) errors['resume'] = 'Attach a PDF or DOCX file';
    else if (!/\.(pdf|docx)$/i.test(this.resume.name)) errors['resume'] = 'Attach a PDF or DOCX file';
    else if (this.resume.size > MAX_RESUME_BYTES) errors['resume'] = 'Choose a file up to 5 MB';
    return errors;
  }
  protected pick(event: Event) {
    this.resume = (event.target as HTMLInputElement).files?.[0] ?? null;
    this.form.updateValueAndValidity(); // re-checks the errors on screen
  }
  protected async submit() {
    const sent = await this.state.submit(() => {
      const body = new FormData();
      for (const [key, value] of Object.entries(this.form.getRawValue())) body.set(key, String(value));
      body.set('job_slug', this.slug());
      body.set('resume', this.resume!);
      if (this.token()) body.set('turnstile_token', this.token()!);
      return firstValueFrom(this.api.sendApplication(body));
    });
    if (sent) this.analytics.track('application_submitted');
    else if (this.state.failure()) this.turnstile()?.reset();
  }
}
