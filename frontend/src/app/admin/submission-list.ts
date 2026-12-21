import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { apiError } from '../core/api';
import { AdminApi } from './admin-api';
import { type SubmissionKind, SUBMISSIONS } from './fields';
import { ListControls } from './list-controls';
import { listState } from './list-state';

@Component({
  imports: [RouterLink, DatePipe, ListControls],
  template: `
    <div class="flex flex-wrap items-center justify-between gap-4">
      <h1 class="text-3xl sm:text-3xl lg:text-3xl">{{ type().label }}</h1>
      @if (kind() === 'leads') { <button type="button" class="btn btn-line" [disabled]="busy()" (click)="export()">Export CSV</button> }
    </div>
    <app-list-controls [state]="state" [statuses]="type().statuses">
      @if (state.result()?.items?.length) {
        <div class="mt-6 overflow-x-auto rounded-card bg-white">
          <table class="w-full text-left">
            <thead class="border-b border-line text-sm"><tr><th class="p-4">Name</th><th class="p-4">{{ kind() === 'leads' ? 'Company' : 'Role' }}</th><th class="p-4">Status</th><th class="p-4">Received</th></tr></thead>
            <tbody>
              @for (r of state.result()!.items; track r.id) {
                <tr class="border-b border-line last:border-0">
                  <td class="p-4"><a [routerLink]="[type().path, r.id]" class="link">{{ r['name'] }}</a><br /><span class="text-sm text-slate">{{ r['email'] }}</span></td>
                  <td class="p-4">{{ r[type().column] ?? '–' }}</td>
                  <td class="p-4"><span class="badge">{{ r['status'] }}</span></td>
                  <td class="p-4 whitespace-nowrap">{{ $any(r['created_at']) | date: 'd MMM y, HH:mm' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </app-list-controls>
  `,
})
export class SubmissionList {
  private readonly api = inject(AdminApi);
  readonly kind = input.required<SubmissionKind>();
  protected readonly type = computed(() => SUBMISSIONS[this.kind()]);
  protected readonly state = listState(this.api, this.kind);
  protected readonly busy = signal(false);

  protected async export() {
    this.busy.set(true);
    try {
      await this.api.exportLeads();
    } catch (err) {
      this.state.error.set(apiError(err).message);
    } finally {
      this.busy.set(false);
    }
  }
}
