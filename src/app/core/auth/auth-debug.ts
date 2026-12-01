import { Component, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import Keycloak from 'keycloak-js';
import { KEYCLOAK_EVENT_SIGNAL, KeycloakEventType, typeEventArgs, ReadyArgs } from 'keycloak-angular';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-auth-debug',
  template: `
    @if (authenticated()) {
      <p>Connectée : {{ keycloak.tokenParsed?.['given_name'] }}</p>
      <button (click)="logout()">Logout</button>
      <button (click)="callMe()">Appeler /api/me</button>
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

  login() { this.keycloak.login({ redirectUri: window.location.origin }); }
  logout() { this.keycloak.logout({ redirectUri: window.location.origin }); }

  callMe() {
    this.http.get(environment.backendUrl + '/api/me').subscribe({
      next: (r) => this.result.set(JSON.stringify(r, null, 2)),
      error: (e) => this.result.set('Erreur ' + e.status),
    });
  }
}
