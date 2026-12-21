import { computed, effect, signal, untracked } from '@angular/core';
import type { Page } from '../contracts';
import { apiError } from '../core/api';
import type { AdminApi, Row } from './admin-api';

/** Search, status filter and paging for admin lists. Ignores replies that arrive out of order. */
export function listState(api: AdminApi, resource: () => string) {
  const search = signal('');
  const status = signal('');
  const page = signal(1);
  const result = signal<Page<Row> | null>(null);
  const error = signal('');
  let latest = 0;

  async function refresh() {
    const ticket = ++latest;
    error.set('');
    try {
      const found = await api.list(resource(), {
        page: page(),
        page_size: 20,
        ...(search() && { search: search() }),
        ...(status() && { status: status() }),
      });
      if (ticket === latest) result.set(found);
    } catch (err) {
      if (ticket === latest) error.set(apiError(err).message);
    }
  }

  effect(() => {
    resource();
    untracked(() => {
      search.set('');
      status.set('');
      page.set(1);
      result.set(null);
      void refresh();
    });
  });

  let timer: ReturnType<typeof setTimeout> | undefined;
  const change = (update: () => void, wait = 0) => {
    update();
    clearTimeout(timer);
    timer = setTimeout(() => void refresh(), wait);
  };

  return {
    search, status, page, result, error, refresh,
    pages: computed(() => Math.max(1, Math.ceil((result()?.total ?? 0) / 20))),
    setSearch: (value: string) => change(() => { search.set(value); page.set(1); }, 250),
    setStatus: (value: string) => change(() => { status.set(value); page.set(1); }),
    setPage: (value: number) => change(() => page.set(value)),
  };
}
