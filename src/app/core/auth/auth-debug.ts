import { Component, effect, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import Keycloak from 'keycloak-js';
import { KEYCLOAK_EVENT_SIGNAL, KeycloakEventType, typeEventArgs, ReadyArgs } from 'keycloak-angular';

// Hard-coded on purpose: environment.backendUrl ends with /api, but UserController is mapped on /users
const BACKEND_ME_URL = 'http://localhost:8080/users/me';
const CLIENT_ID = 'lms-winxclub-frontend';

@Component({
  selector: 'app-auth-debug',
  template: `
    @if (authenticated()) {
      <p>Logged in as {{ keycloak.tokenParsed?.['name'] }} ({{ keycloak.tokenParsed?.['email'] }})</p>
      <p>Roles in token: {{ roles }}</p>
      <button (click)="callBackend()">Call backend (GET /users/me)</button>
      <button (click)="logout()">Logout</button>
    } @else {
      <button (click)="login()">Login</button>
    }
    <pre>{{ result() }}</pre>
  `,
})
export class AuthDebug {
  protected readonly keycloak = inject(Keycloak);
  private readonly http = inject(HttpClient);
  protected readonly authenticated = signal(false);
  protected readonly result = signal('');

  constructor() {
    const keycloakSignal = inject(KEYCLOAK_EVENT_SIGNAL);
    effect(() => {
      const event = keycloakSignal();
      if (event.type === KeycloakEventType.Ready) {
        this.authenticated.set(typeEventArgs<ReadyArgs>(event.args));
      }
      if (event.type === KeycloakEventType.AuthLogout) {
        this.authenticated.set(false);
      }
    });
  }

  get roles(): string[] {
    return this.keycloak.tokenParsed?.resource_access?.[CLIENT_ID]?.roles ?? [];
  }

  login() { this.keycloak.login({ redirectUri: window.location.origin }); }
  logout() { this.keycloak.logout({ redirectUri: window.location.origin }); }

  callBackend() {
    this.http.get(BACKEND_ME_URL).subscribe({
      next: (user) =>
        this.result.set('200 - Token accepted, user exists in the database.\n\n' + JSON.stringify(user, null, 2)),
      error: (e: HttpErrorResponse) => this.result.set(this.explain(e)),
    });
  }

  private explain(e: HttpErrorResponse): string {
    const body = e.error ? '\n\nBackend response:\n' + JSON.stringify(e.error, null, 2) : '';
    switch (e.status) {
      case 0:
        return '0 - Backend unreachable, or blocked by CORS.';
      case 401:
        return '401 - Token missing, expired or rejected by the backend.' + body;
      case 404:
        return '404 - If the message below mentions the user, the token is accepted and the user is just not in the database yet (expected for now). Otherwise the URL is wrong.' + body;
      default:
        return e.status + ' - Unexpected error.' + body;
    }
  }
}
