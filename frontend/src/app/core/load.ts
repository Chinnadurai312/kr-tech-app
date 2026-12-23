import { inject } from '@angular/core';
import type { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { catchError, map, type Observable, of } from 'rxjs';
import { Api } from './api';

export type Loaded<T> = { state: 'ok'; data: T } | { state: 'missing' } | { state: 'error' };

/** Loads page data before the page shows. Pages render a fallback for the other two states. */
export const load =
  <T>(fetch: (api: Api, route: ActivatedRouteSnapshot) => Observable<T>): ResolveFn<Loaded<T>> =>
  (route) =>
    fetch(inject(Api), route).pipe(
      map((data): Loaded<T> => ({ state: 'ok', data })),
      catchError((err) => of<Loaded<T>>({ state: err?.status === 404 ? 'missing' : 'error' })),
    );

export const dataOf = <T>(loaded: Loaded<T>): T | null => (loaded.state === 'ok' ? loaded.data : null);
