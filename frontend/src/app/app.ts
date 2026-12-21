import { Component, computed, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    @if (loading()) {
      <div class="fixed inset-x-0 top-0 z-50 h-1 bg-marigold motion-safe:animate-pulse" role="status">
        <span class="sr-only">Loading page</span>
      </div>
    }
    <router-outlet />
  `,
})
export class App {
  private readonly router = inject(Router);
  protected readonly loading = computed(() => {
    const navigation = this.router.currentNavigation();
    return !!navigation && navigation.id > 1;
  });
}
