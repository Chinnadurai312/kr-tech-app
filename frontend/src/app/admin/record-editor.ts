import { Component, computed, effect, ElementRef, inject, input, signal } from '@angular/core';
import type { CanDeactivateFn } from '@angular/router';
import type { z } from 'zod';
import type { ContentKey } from '../contracts';
import { apiError } from '../core/api';
import { fieldErrors } from '../shared/form-state';
import { AdminApi } from './admin-api';
import { type Field, slugify } from './fields';

type Values = Record<string, unknown>;
type Pair = Record<string, string>;

/** Turns what a person types into the value the API expects. */
export function fromText(field: Field, text: string): unknown {
  const lines = () => text.split('\n').map((l) => l.trim()).filter(Boolean);
  if (field.type === 'lines') return lines();
  if (field.type === 'pairs') {
    const [a, b] = field.pair!;
    return lines().map((line) => {
      const [first, ...rest] = line.split('|');
      return { [a]: first.trim(), [b]: rest.join('|').trim() };
    });
  }
  return text;
}
export function toText(field: Field, value: unknown): string {
  if (field.type === 'lines') return ((value as string[] | undefined) ?? []).join('\n');
  if (field.type === 'pairs') {
    const [a, b] = field.pair!;
    return ((value as Pair[] | undefined) ?? []).map((p) => `${p[a]} | ${p[b]}`).join('\n');
  }
  return value == null ? '' : String(value);
}

/** One form for every content type and for site settings, driven by the field list. */
@Component({
  selector: 'app-record-editor',
  template: `
    <form (submit)="submit($event)" novalidate class="mt-8 max-w-3xl space-y-6 rounded-card bg-white p-6 sm:p-8">
      @for (f of fields(); track f.key) {
        <div>
          @if (f.type === 'checks') {
            <fieldset>
              <legend class="label">{{ f.label }}</legend>
              <div class="mt-2 grid gap-2 sm:grid-cols-2">
                @for (o of options()[f.key] ?? []; track o.value) {
                  <label class="flex items-center gap-2"><input type="checkbox" class="size-5 accent-navy" [checked]="has(f.key, o.value)" (change)="toggle(f.key, o.value)" />{{ o.label }}</label>
                }
              </div>
            </fieldset>
          } @else {
            <label [for]="'f-' + f.key" class="label">{{ f.label }}</label>
            @if (f.help || f.type === 'markdown') { <p [id]="'h-' + f.key" class="mt-1 text-sm text-slate">{{ f.help ?? 'Markdown: ## heading, - list, **bold**, [text](link)' }}</p> }
            @switch (f.type) {
              @case ('select') {
                <select [id]="'f-' + f.key" class="field" [attr.aria-invalid]="!!errorFor(f)" [attr.aria-describedby]="describe(f)" (change)="set(f, $event)">
                  <option value="" [selected]="!values()[f.key]">Choose…</option>
                  @for (o of options()[f.key] ?? []; track o.value) { <option [value]="o.value" [selected]="values()[f.key] === o.value">{{ o.label }}</option> }
                </select>
              }
              @case ('image') {
                @if (values()[f.key]; as src) {
                  <img [src]="src" alt="Current cover" class="mt-2 max-h-48 rounded" />
                  <button type="button" class="link mt-2" (click)="put(f.key, null)">Remove image</button>
                }
                <input [id]="'f-' + f.key" type="file" accept="image/jpeg,image/png,image/webp" class="field" [attr.aria-describedby]="describe(f)" (change)="upload(f, $event)" />
              }
              @case ('text') { <input [id]="'f-' + f.key" type="text" class="field" [value]="text(f)" [attr.aria-invalid]="!!errorFor(f)" [attr.aria-describedby]="describe(f)" (input)="set(f, $event)" /> }
              @case ('number') { <input [id]="'f-' + f.key" type="number" min="0" class="field" [value]="text(f)" [attr.aria-invalid]="!!errorFor(f)" [attr.aria-describedby]="describe(f)" (input)="set(f, $event)" /> }
              @default { <textarea [id]="'f-' + f.key" class="field" [rows]="f.type === 'markdown' ? 14 : 4" [value]="text(f)" [attr.aria-invalid]="!!errorFor(f)" [attr.aria-describedby]="describe(f)" (input)="set(f, $event)"></textarea> }
            }
          }
          @if (errorFor(f); as e) { <p [id]="'e-' + f.key" class="error">{{ e }}</p> }
        </div>
      }
      @if (failure()) { <p role="alert" class="error text-base">{{ failure() }}</p> }
      <div class="flex items-center gap-5">
        <button type="submit" class="btn btn-dark" [disabled]="busy()">{{ busy() ? 'Saving…' : 'Save' }}</button>
        <span role="status">{{ saved() ? 'Saved' : '' }}</span>
      </div>
    </form>
  `,
})
export class RecordEditor {
  private readonly api = inject(AdminApi);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly fields = input.required<Field[]>();
  readonly initial = input.required<Values>();
  readonly schema = input.required<z.ZodType>();
  readonly save = input.required<(value: Values) => Promise<unknown>>();

  protected readonly values = signal<Values>({});
  protected readonly errors = signal<Record<string, string>>({});
  protected readonly failure = signal('');
  protected readonly busy = signal(false);
  protected readonly saved = signal(false);
  private readonly loaded = signal<Record<string, { value: string; label: string }[]>>({});
  protected readonly options = computed(() => ({
    ...Object.fromEntries(this.fields().filter((f) => f.options).map((f) => [f.key, f.options!.map((o) => ({ value: o, label: o }))])),
    ...this.loaded(),
  }));
  dirty = false;
  private slugEdited = false;
  /** The text as typed, so that lists do not lose spaces and line breaks while editing. */
  private readonly drafts = new Map<string, string>();

  constructor() {
    effect(() => {
      this.values.set({ ...this.initial() });
      this.drafts.clear();
      this.slugEdited = !!this.initial()['slug'];
    });
    effect(() => {
      for (const f of this.fields()) if (f.from) void this.loadOptions(f.key, f.from);
    });
  }

  private async loadOptions(key: string, from: ContentKey) {
    try {
      const { items } = await this.api.list(from, { page_size: 100 });
      const found = items.map((r) => ({ value: String(r['slug']), label: String(r['title']) }));
      this.loaded.update((all) => ({ ...all, [key]: found }));
    } catch (err) {
      this.failure.set(apiError(err).message);
    }
  }

  protected errorFor = (f: Field) => Object.entries(this.errors()).find(([k]) => k === f.key || k.startsWith(`${f.key}.`))?.[1];
  protected describe(f: Field) {
    const ids = [f.help || f.type === 'markdown' ? `h-${f.key}` : '', this.errorFor(f) ? `e-${f.key}` : ''].filter(Boolean);
    return ids.length ? ids.join(' ') : null;
  }
  protected text = (f: Field) => this.drafts.get(f.key) ?? toText(f, this.values()[f.key]);

  protected put(key: string, value: unknown) {
    this.dirty = true;
    this.saved.set(false);
    this.values.update((v) => ({ ...v, [key]: value }));
  }
  protected set(field: Field, event: Event) {
    const text = (event.target as HTMLInputElement).value;
    this.drafts.set(field.key, text);
    this.put(field.key, fromText(field, text));
    if (field.key === 'slug') this.slugEdited = true;
    if (field.key === 'title' && !this.slugEdited && this.fields().some((f) => f.key === 'slug')) this.put('slug', slugify(text));
  }
  private listOf = (key: string) => (this.values()[key] as string[] | undefined) ?? [];
  protected has = (key: string, value: string) => this.listOf(key).includes(value);
  protected toggle(key: string, value: string) {
    this.put(key, this.has(key, value) ? this.listOf(key).filter((v) => v !== value) : [...this.listOf(key), value]);
  }
  protected async upload(field: Field, event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.busy.set(true);
    this.failure.set('');
    try {
      this.put(field.key, (await this.api.upload(file)).url);
    } catch (err) {
      this.failure.set(apiError(err).message);
    } finally {
      this.busy.set(false);
    }
  }

  protected async submit(event: Event) {
    event.preventDefault();
    if (this.busy()) return;
    this.saved.set(false);
    this.failure.set('');
    const value = Object.fromEntries(this.fields().map((f) => [f.key, this.values()[f.key]]));
    this.errors.set(fieldErrors(this.schema(), value));
    if (Object.keys(this.errors()).length) return this.focusError();
    this.busy.set(true);
    try {
      this.dirty = false;
      await this.save()(value);
      this.saved.set(true);
    } catch (err) {
      this.dirty = true;
      const { message, fields } = apiError(err);
      this.errors.set(fields);
      this.failure.set(message);
      this.focusError();
    } finally {
      this.busy.set(false);
    }
  }
  private focusError() {
    setTimeout(() => this.host.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
  }
}

export interface HasEditor {
  editor(): RecordEditor | undefined;
}
export const confirmLeave: CanDeactivateFn<HasEditor> = (page) =>
  !page.editor()?.dirty || confirm('Leave without saving your changes?');
