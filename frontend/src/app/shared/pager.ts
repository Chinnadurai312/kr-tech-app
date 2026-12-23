import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Page } from '../contracts';

@Component({
  selector: 'app-pager',
  imports: [RouterLink],
  template: `
    @if (pages() > 1) {
      <nav aria-label="Pages" class="mt-12 flex items-center gap-6">
        @if (of().page > 1) {
          <a [routerLink]="[]" [queryParams]="{ page: of().page - 1 === 1 ? null : of().page - 1 }" queryParamsHandling="merge" class="link">Previous</a>
        }
        <span>Page {{ of().page }} of {{ pages() }}</span>
        @if (of().page < pages()) {
          <a [routerLink]="[]" [queryParams]="{ page: of().page + 1 }" queryParamsHandling="merge" class="link">Next</a>
        }
      </nav>
    }
  `,
})
export class Pager {
  readonly of = input.required<Page<unknown>>();
  protected readonly pages = computed(() => Math.ceil(this.of().total / this.of().page_size));
}
