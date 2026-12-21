import { HttpClient, type HttpInterceptorFn } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import type { SupabaseClient } from '@supabase/supabase-js';
import { firstValueFrom, from, switchMap } from 'rxjs';

type AuthConfig = { mode: 'demo' } | { mode: 'supabase'; url: string; publishable_key: string };
const DEMO_KEY = 'krtech-demo-token';

/** Staff sign-in. Supabase loads only when somebody opens the admin area. */
@Injectable({ providedIn: 'root' })
export class Session {
  private readonly http = inject(HttpClient);
  private config?: Promise<{ demo: boolean; supabase: SupabaseClient | null }>;
  readonly user = signal<{ email: string; role: 'admin' | 'editor' } | null>(null);

  setup() {
    return (this.config ??= this.connect().catch((err) => {
      this.config = undefined;
      throw err;
    }));
  }

  private async connect() {
    const config = await firstValueFrom(this.http.get<AuthConfig>('/api/v1/auth-config'));
    if (config.mode === 'demo') return { demo: true, supabase: null };
    const { createClient } = await import('@supabase/supabase-js');
    return { demo: false, supabase: createClient(config.url, config.publishable_key) };
  }

  async token(): Promise<string | null> {
    const { supabase } = await this.setup();
    if (!supabase) return sessionStorage.getItem(DEMO_KEY);
    return (await supabase.auth.getSession()).data.session?.access_token ?? null;
  }

  async signIn(email: string, password: string) {
    const { supabase } = await this.setup();
    if (supabase) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error('Email or password is incorrect.');
    } else {
      const res = await firstValueFrom(
        this.http.post<{ access_token: string }>('/api/v1/demo/session', { email, password }),
      );
      sessionStorage.setItem(DEMO_KEY, res.access_token);
    }
    try {
      await this.loadUser();
    } catch (err) {
      await this.signOut();
      throw err;
    }
  }

  async signOut() {
    const { supabase } = await this.setup();
    if (supabase) await supabase.auth.signOut({ scope: 'local' });
    sessionStorage.removeItem(DEMO_KEY);
    this.user.set(null);
  }

  async restore(): Promise<boolean> {
    if (this.user()) return true;
    try {
      if (!(await this.token())) return false;
      await this.loadUser();
      return true;
    } catch {
      return false;
    }
  }

  private async loadUser() {
    this.user.set(await firstValueFrom(this.http.get<{ email: string; role: 'admin' | 'editor' }>('/api/v1/admin/me')));
  }
}

export const adminAuthInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/v1/admin/')) return next(req);
  return from(inject(Session).token()).pipe(
    switchMap((token) => next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req)),
  );
};

/** These guards shape the interface. The API checks every request itself. */
export const signedIn: CanActivateFn = async () => {
  const router = inject(Router);
  return (await inject(Session).restore()) || router.parseUrl('/admin/login');
};
export const adminOnly: CanActivateFn = () =>
  inject(Session).user()?.role === 'admin' || inject(Router).parseUrl('/admin/content/services');
