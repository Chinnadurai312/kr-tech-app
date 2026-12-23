import { Component, input } from '@angular/core';
import type { listState } from './list-state';

@Component({
  selector: 'app-list-controls',
  template: `
    <div class="mt-6 grid gap-4 sm:grid-cols-[2fr_1fr]">
      <div>
        <label for="search" class="label">Search</label>
        <input id="search" type="search" class="field" [value]="state().search()" (input)="state().setSearch(search.value)" #search />
      </div>
      @if (statuses().length) {
        <div>
          <label for="status-filter" class="label">Status</label>
          <select id="status-filter" class="field" (change)="state().setStatus(filter.value)" #filter>
            <option value="" [selected]="!state().status()">All</option>
            @for (s of statuses(); track s) { <option [value]="s" [selected]="s === state().status()">{{ s }}</option> }
          </select>
        </div>
      }
    </div>
    @if (state().error()) {
      <p role="alert" class="error mt-6 text-base">{{ state().error() }} <button type="button" class="link" (click)="state().refresh()">Try again</button></p>
    }
    @if (state().result(); as r) {
      @if (!r.items.length) { <p class="mt-8 text-lg">{{ state().search() || state().status() ? 'Nothing matches.' : 'Nothing here yet.' }}</p> }
    } @else if (!state().error()) {
      <p class="mt-8" role="status">Loading…</p>
    }
    <ng-content />
    @if (state().pages() > 1) {
      <nav aria-label="Pages" class="mt-6 flex items-center gap-4">
        <button type="button" class="btn btn-line" [disabled]="state().page() === 1" (click)="state().setPage(state().page() - 1)">Previous</button>
        <span>Page {{ state().page() }} of {{ state().pages() }}</span>
        <button type="button" class="btn btn-line" [disabled]="state().page() === state().pages()" (click)="state().setPage(state().page() + 1)">Next</button>
      </nav>
    }
  `,
})
export class ListControls {
  readonly state = input.required<ReturnType<typeof listState>>();
  readonly statuses = input<readonly string[]>([]);
}
