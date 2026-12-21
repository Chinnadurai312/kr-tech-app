import { FetchBackend, HttpBackend, type HttpRequest } from '@angular/common/http';
import { type ApplicationConfig, inject, Injectable, mergeApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { SITE_ORIGIN } from './core/seo';

/** Sends /api requests straight to the backend while rendering, instead of back through this server. */
@Injectable()
class ServerBackend implements HttpBackend {
  private readonly fetch = inject(FetchBackend);
  private readonly api = process.env['API_URL'] || 'http://localhost:3001';

  handle(req: HttpRequest<unknown>) {
    const url = new URL(req.url, 'http://localhost');
    const direct = url.pathname.startsWith('/api/')
      ? req.clone({ url: new URL(url.pathname + url.search, this.api).href })
      : req;
    return this.fetch.handle(direct);
  }
}

const siteUrl = process.env['SITE_URL']?.replace(/\/$/, '');

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    { provide: HttpBackend, useClass: ServerBackend },
    ...(siteUrl ? [{ provide: SITE_ORIGIN, useValue: siteUrl }] : []),
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
