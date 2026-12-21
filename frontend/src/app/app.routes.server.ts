import { RenderMode, type ServerRoute } from '@angular/ssr';

/** Every public page shows editable content (at least in the header and footer), so none is prerendered. */
export const serverRoutes: ServerRoute[] = [
  { path: 'admin', renderMode: RenderMode.Client },
  { path: 'admin/**', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server },
];
