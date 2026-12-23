import { afterNextRender, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import type { FormGroup } from '@angular/forms';
import type { z } from 'zod';
import { apiError } from '../core/api';

export function fieldErrors(schema: z.ZodType, value: unknown): Record<string, string> {
  const result = schema.safeParse(value);
  const errors: Record<string, string> = {};
  for (const issue of result.error?.issues ?? []) errors[issue.path.join('.')] ??= issue.message;
  return errors;
}

/** Shared behaviour for public forms: same rules as the API, one submission at a time, values kept on failure. */
export function formState(form: FormGroup, validate: () => Record<string, string>) {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const errors = signal<Record<string, string>>({});
  const status = signal<'idle' | 'sending' | 'sent'>('idle');
  const failure = signal('');
  // Typing before the page is interactive would be lost, so fields stay disabled until then.
  const ready = signal(false);
  let attempted = false;

  afterNextRender(() => ready.set(true));
  const changes = form.valueChanges.subscribe(() => attempted && errors.set(validate()));
  inject(DestroyRef).onDestroy(() => changes.unsubscribe());

  const focusFirstError = () =>
    setTimeout(() => host.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());

  return {
    errors,
    status,
    failure,
    ready,
    async submit(send: () => Promise<unknown>): Promise<boolean> {
      if (status() === 'sending') return false;
      attempted = true;
      failure.set('');
      errors.set(validate());
      if (Object.keys(errors()).length) {
        focusFirstError();
        return false;
      }
      status.set('sending');
      try {
        await send();
        status.set('sent');
        setTimeout(() => host.querySelector<HTMLElement>('[data-success]')?.focus());
        return true;
      } catch (err) {
        const { message, fields } = apiError(err);
        status.set('idle');
        errors.set(fields);
        failure.set(message);
        focusFirstError();
        return false;
      }
    },
  };
}
