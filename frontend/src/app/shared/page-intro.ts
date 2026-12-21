import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-page-intro',
  imports: [RouterLink],
  template: `
    <div class="border-b border-line bg-mist">
      <div class="wrap py-14 sm:py-20">
        @if (parent(); as p) {
          <nav aria-label="Breadcrumb" class="mb-5">
            <a [routerLink]="p.path" class="link"><span aria-hidden="true">← </span>{{ p.label }}</a>
          </nav>
        }
        <h1 class="max-w-4xl">{{ heading() }}</h1>
        @if (text()) { <p class="lead mt-6 max-w-2xl">{{ text() }}</p> }
        <ng-content />
      </div>
    </div>
  `,
})
export class PageIntro {
  readonly heading = input.required<string>();
  readonly text = input('');
  readonly parent = input<{ path: string; label: string }>();
}
