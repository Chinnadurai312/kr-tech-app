import { Component, inject } from '@angular/core';
import { isPlaceholder, Site } from '../core/site';

@Component({
  selector: 'app-contact-details',
  template: `
    <ul class="space-y-2">
      @if (site.settings().phone; as phone) {
        <li>
          @if (isPlaceholder(phone)) { {{ phone }} } @else { <a class="underline underline-offset-4" [href]="'tel:' + phone.replaceAll(' ', '')">{{ phone }}</a> }
        </li>
      }
      @if (site.settings().sales_email; as email) {
        <li>
          @if (isPlaceholder(email)) { {{ email }} } @else { <a class="underline underline-offset-4" [href]="'mailto:' + email">{{ email }}</a> }
        </li>
      }
      @for (l of site.settings().locations; track l.label) {
        <li><span class="font-semibold">{{ l.label }}</span><br />{{ l.address }}</li>
      }
    </ul>
  `,
})
export class ContactDetails {
  protected readonly site = inject(Site);
  protected readonly isPlaceholder = isPlaceholder;
}
