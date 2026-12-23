import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { apiError } from '../core/api';
import { Session } from '../core/session';
import { Logo } from '../layout/logo';

@Component({
  imports: [FormsModule, Logo],
  template: `
    <main class="grid min-h-dvh place-items-center bg-mist p-5">
      <form (ngSubmit)="submit()" class="w-full max-w-sm rounded-card bg-white p-8 shadow">
        <app-logo />
        <h1 class="mt-8 text-2xl sm:text-2xl lg:text-2xl">Staff sign in</h1>
        <label for="email" class="label mt-6">Email</label>
        <input id="email" name="email" type="email" autocomplete="username" required class="field" [(ngModel)]="email" />
        <label for="password" class="label mt-5">Password</label>
        <input id="password" name="password" type="password" autocomplete="current-password" required class="field" [(ngModel)]="password" />
        @if (error()) { <p role="alert" class="error">{{ error() }}</p> }
        <button type="submit" class="btn btn-dark mt-6 w-full" [disabled]="busy()">{{ busy() ? 'Signing in…' : 'Sign in' }}</button>
      </form>
    </main>
  `,
})
export class LoginPage {
  private readonly session = inject(Session);
  private readonly router = inject(Router);
  protected email = '';
  protected password = '';
  protected readonly error = signal('');
  protected readonly busy = signal(false);

  protected async submit() {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      await this.session.signIn(this.email.trim(), this.password);
      await this.router.navigateByUrl('/admin');
    } catch (err) {
      const isHttp = !!err && typeof err === 'object' && 'status' in err;
      this.error.set(err instanceof Error && !isHttp ? err.message : apiError(err).message);
    } finally {
      this.busy.set(false);
    }
  }
}
