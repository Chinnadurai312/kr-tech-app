import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { type ContentKey, CONTENT_STATUSES } from '../contracts';
import { apiError } from '../core/api';
import { AdminApi, type Row } from './admin-api';
import { CONTENT } from './fields';
import { ListControls } from './list-controls';
import { listState } from './list-state';

@Component({
  imports: [RouterLink, ListControls],
  template: `
    @if (type(); as t) {
      <div class="flex flex-wrap items-center justify-between gap-4">
        <h1 class="text-3xl sm:text-3xl lg:text-3xl">{{ t.label }}</h1>
        <a [routerLink]="['/admin/content', resource(), 'new']" class="btn btn-dark">New {{ t.singular }}</a>
      </div>
      <app-list-controls [state]="state" [statuses]="hasStatus() ? statuses : []">
        @if (state.result()?.items?.length) {
          <div class="mt-6 overflow-x-auto rounded-card bg-white">
            <table class="w-full text-left">
              <thead class="border-b border-line text-sm"><tr><th class="p-4">Name</th>@if (hasStatus()) { <th class="p-4">Status</th> }<th class="p-4"><span class="sr-only">Actions</span></th></tr></thead>
              <tbody>
                @for (r of state.result()!.items; track r.id) {
                  <tr class="border-b border-line last:border-0">
                    <td class="p-4"><a [routerLink]="['/admin/content', resource(), r.id]" class="link">{{ r[t.name] }}</a></td>
                    @if (hasStatus()) {
                      <td class="p-4"><span class="badge">{{ r['status'] }}</span></td>
                    }
                    <td class="p-4 text-right whitespace-nowrap">
                      @if (hasStatus()) {
                        <button type="button" class="link" (click)="toggle(r)">{{ r['status'] === 'published' ? 'Unpublish' : 'Publish' }}<span class="sr-only"> {{ r[t.name] }}</span></button>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </app-list-controls>
    } @else {
      <h1 class="text-3xl">Unknown content type</h1>
    }
  `,
})
export class ContentList {
  private readonly api = inject(AdminApi);
  readonly resource = input.required<ContentKey>();
  protected readonly statuses = CONTENT_STATUSES;
  protected readonly type = computed(() => (Object.hasOwn(CONTENT, this.resource()) ? CONTENT[this.resource()] : null));
  protected readonly hasStatus = computed(() => !!this.type()?.fields.some((f) => f.key === 'status'));
  protected readonly state = listState(this.api, this.resource);

  protected async toggle(row: Row) {
    try {
      await this.api.setStatus(this.resource(), row.id, row['status'] === 'published' ? 'draft' : 'published');
      await this.state.refresh();
    } catch (err) {
      this.state.error.set(apiError(err).message);
    }
  }
}
