import { Component, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { type ContentKey, contentSchemas } from '../contracts';
import { apiError } from '../core/api';
import { AdminApi } from './admin-api';
import { CONTENT } from './fields';
import { type HasEditor, RecordEditor } from './record-editor';

@Component({
  imports: [RouterLink, RecordEditor],
  template: `
    <p><a [routerLink]="['/admin/content', resource()]" class="link">← {{ type()?.label }}</a></p>
    <h1 class="mt-4 text-3xl sm:text-3xl lg:text-3xl">{{ id() === 'new' ? 'New' : 'Edit' }} {{ type()?.singular }}</h1>
    @if (error()) { <p role="alert" class="error mt-6 text-base">{{ error() }}</p> }
    @if (record(); as r) {
      @if (type()?.path && r['status'] === 'published') {
        <p class="mt-3"><a [href]="type()!.path + '/' + r['slug']" target="_blank" class="link">View on the site (new tab)</a></p>
      }
      <app-record-editor [fields]="type()!.fields" [initial]="r" [schema]="schema()" [save]="save" />
      @if (id() !== 'new') {
        <button type="button" class="link mt-8 text-danger" (click)="remove()">Delete this {{ type()!.singular }}</button>
      }
    } @else if (!error()) { <p class="mt-6" role="status">Loading…</p> }
  `,
})
export class ContentEdit implements HasEditor {
  private readonly api = inject(AdminApi);
  private readonly router = inject(Router);
  readonly resource = input.required<ContentKey>();
  readonly id = input.required<string>();
  readonly editor = viewChild(RecordEditor);
  protected readonly type = computed(() => (Object.hasOwn(CONTENT, this.resource()) ? CONTENT[this.resource()] : null));
  protected readonly schema = computed(() => contentSchemas[this.resource()]);
  protected readonly record = signal<Record<string, unknown> | null>(null);
  protected readonly error = signal('');

  constructor() {
    effect(() => void this.load(this.resource(), this.id()));
  }
  private async load(resource: ContentKey, id: string) {
    this.record.set(null);
    this.error.set('');
    if (!Object.hasOwn(CONTENT, resource)) return this.error.set('Unknown content type.');
    if (id === 'new') {
      return this.record.set({ status: 'draft', sort_order: 0, body: '', ...(resource === 'posts' && { author_name: 'KR Tech Solutions' }) });
    }
    try {
      this.record.set(await this.api.get(resource, id));
    } catch (err) {
      this.error.set(apiError(err).message);
    }
  }
  protected readonly save = async (value: Record<string, unknown>) => {
    if (this.id() === 'new') {
      const created = await this.api.create(this.resource(), value);
      await this.router.navigate(['/admin/content', this.resource(), created.id], { replaceUrl: true });
    } else {
      this.record.set(await this.api.replace(this.resource(), this.id(), value));
    }
  };
  protected async remove() {
    if (!confirm('Delete this permanently? It cannot be undone.')) return;
    try {
      await this.api.remove(this.resource(), this.id());
      const editor = this.editor();
      if (editor) editor.dirty = false;
      await this.router.navigate(['/admin/content', this.resource()]);
    } catch (err) {
      this.error.set(apiError(err).message);
    }
  }
}
