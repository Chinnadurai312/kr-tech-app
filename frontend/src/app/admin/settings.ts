import { Component, inject, signal, viewChild } from '@angular/core';
import { settingsSchema } from '../contracts';
import { apiError } from '../core/api';
import { Site } from '../core/site';
import { AdminApi } from './admin-api';
import { SETTINGS_FIELDS } from './fields';
import { type HasEditor, RecordEditor } from './record-editor';

@Component({
  imports: [RecordEditor],
  template: `
    <h1 class="text-3xl sm:text-3xl lg:text-3xl">Site settings</h1>
    <p class="mt-3 max-w-2xl">Values in [brackets] are placeholders. Replace them before launch.</p>
    @if (error()) { <p role="alert" class="error mt-6 text-base">{{ error() }}</p> }
    @if (record(); as r) { <app-record-editor [fields]="fields" [initial]="r" [schema]="schema" [save]="save" /> }
  `,
})
export class SettingsPage implements HasEditor {
  private readonly api = inject(AdminApi);
  private readonly site = inject(Site);
  readonly editor = viewChild(RecordEditor);
  protected readonly fields = SETTINGS_FIELDS;
  protected readonly schema = settingsSchema;
  protected readonly record = signal<Record<string, unknown> | null>(null);
  protected readonly error = signal('');

  constructor() {
    this.api.settings().then((r) => this.record.set(r), (err) => this.error.set(apiError(err).message));
  }
  protected readonly save = async (value: Record<string, unknown>) => {
    await this.api.saveSettings(value);
    await this.site.load();
  };
}
