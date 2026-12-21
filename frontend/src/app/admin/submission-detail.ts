import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { apiError } from '../core/api';
import { AdminApi, download, type Note, type Row } from './admin-api';
import { type SubmissionKind, SUBMISSIONS } from './fields';

@Component({
  imports: [RouterLink, DatePipe],
  template: `
    <p><a [routerLink]="type().path" class="link">← {{ type().label }}</a></p>
    @if (error()) { <p role="alert" class="error mt-6 text-base">{{ error() }}</p> }
    @if (row(); as r) {
      <h1 class="mt-4 text-3xl sm:text-3xl lg:text-3xl">{{ r['name'] }}</h1>
      <p class="mt-1 text-slate">Received {{ $any(r['created_at']) | date: 'd MMMM y, HH:mm' }}</p>
      <div class="mt-8 grid max-w-5xl items-start gap-8 lg:grid-cols-[1.6fr_1fr]">
        <dl class="space-y-5 rounded-card bg-white p-6">
          @for (d of details(); track d.label) {
            <div><dt class="text-sm font-semibold">{{ d.label }}</dt>
              <dd class="mt-1 whitespace-pre-wrap break-words">@if (d.label === 'Email') { <a class="link" [href]="'mailto:' + d.value">{{ d.value }}</a> } @else { {{ d.value }} }</dd></div>
          }
          @if (kind() === 'job-applications') { <button type="button" class="btn btn-dark" (click)="resume()">Download resume</button> }
        </dl>
        <div class="space-y-8">
          <div class="rounded-card bg-white p-6">
            <label for="status" class="label">Status</label>
            <select id="status" class="field" #select (change)="setStatus(select.value)">
              @for (s of type().statuses; track s) { <option [value]="s" [selected]="s === r['status']">{{ s }}</option> }
            </select>
            <p role="status" class="mt-2 text-sm">{{ message() }}</p>
          </div>
          @if (kind() === 'leads') {
            <section class="rounded-card bg-white p-6" aria-labelledby="notes-title">
              <h2 id="notes-title" class="text-xl sm:text-xl">Internal notes</h2>
              <form (submit)="addNote($event, note)" class="mt-4">
                <label for="note" class="label">New note</label>
                <textarea id="note" #note rows="3" maxlength="4000" class="field"></textarea>
                <button type="submit" class="btn btn-dark mt-3">Add note</button>
              </form>
              <ul class="mt-6 space-y-4">
                @for (n of notes(); track n.id) {
                  <li class="border-t border-line pt-4"><p class="whitespace-pre-wrap break-words">{{ n.body }}</p><p class="mt-1 text-sm text-slate">{{ n.author_email }}, {{ n.created_at | date: 'd MMM y, HH:mm' }}</p></li>
                } @empty { <li class="text-slate">No notes yet.</li> }
              </ul>
            </section>
          }
          <button type="button" class="link text-danger" (click)="remove()">Delete permanently</button>
        </div>
      </div>
    } @else if (!error()) { <p class="mt-6" role="status">Loading…</p> }
  `,
})
export class SubmissionDetail {
  private readonly api = inject(AdminApi);
  private readonly router = inject(Router);
  readonly kind = input.required<SubmissionKind>();
  readonly id = input.required<string>();
  protected readonly type = computed(() => SUBMISSIONS[this.kind()]);
  protected readonly row = signal<Row | null>(null);
  protected readonly notes = signal<Note[]>([]);
  protected readonly error = signal('');
  protected readonly message = signal('');
  protected readonly details = computed(() => {
    const r = this.row();
    if (!r) return [];
    const campaign = Object.entries((r['utm'] as Record<string, string>) ?? {}).map(([k, v]) => `${k}: ${v}`).join('\n');
    const values: Record<string, unknown> = { ...r, campaign };
    return this.type().details.filter(([key]) => values[key]).map(([key, label]) => ({ label, value: String(values[key]) }));
  });

  constructor() {
    effect(() => {
      const [kind, id] = [this.kind(), this.id()];
      void this.attempt(async () => {
        this.row.set(await this.api.get(kind, id));
        if (kind === 'leads') this.notes.set((await this.api.notes(id)).items);
      });
    });
  }
  private async attempt(action: () => Promise<void>) {
    this.error.set('');
    try {
      await action();
    } catch (err) {
      this.error.set(apiError(err).message);
    }
  }
  protected setStatus(status: string) {
    this.message.set('');
    return this.attempt(async () => {
      this.row.set(await this.api.setStatus(this.kind(), this.id(), status));
      this.message.set('Status saved');
    });
  }
  protected addNote(event: Event, box: HTMLTextAreaElement) {
    event.preventDefault();
    if (!box.value.trim()) return;
    return this.attempt(async () => {
      const note = await this.api.addNote(this.id(), box.value);
      this.notes.update((all) => [note, ...all]);
      box.value = '';
    });
  }
  protected resume() {
    return this.attempt(async () => {
      const { url, name } = await this.api.resume(this.id());
      download(url, name);
    });
  }
  protected remove() {
    if (!confirm('Delete this record permanently? It cannot be undone.')) return;
    return this.attempt(async () => {
      await this.api.remove(this.kind(), this.id());
      await this.router.navigateByUrl(this.type().path);
    });
  }
}
