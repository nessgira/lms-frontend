import {computed, inject, Injectable} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import Keycloak from 'keycloak-js';
import {KEYCLOAK_EVENT_SIGNAL} from 'keycloak-angular';

export type AppRole = 'STUDENT' | 'COACH';

/** Page the user lands on after logging in or registering. */
export const LOGIN_REDIRECT_PATH = '/profile';

/**
 * Thin wrapper around keycloak-js that exposes the login state as signals,
 * so components never have to talk to Keycloak directly.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly keycloak = inject(Keycloak);
  private readonly keycloakEvents = inject(KEYCLOAK_EVENT_SIGNAL);
  private readonly document = inject(DOCUMENT);

  // keycloak-js is not reactive: every Keycloak event (ready, login, token refresh,
  // logout, ...) re-reads its state so the signals below stay up to date.
  private readonly state = computed(() => {
    this.keycloakEvents();
    return {
      authenticated: this.keycloak.authenticated ?? false,
      token: this.keycloak.tokenParsed,
    };
  });

  readonly isLoggedIn = computed(() => this.state().authenticated);

  /** Keycloak id (`sub`) of the logged-in user, or '' when logged out. Stays equal across token refreshes. */
  readonly userId = computed(() =>
    this.isLoggedIn() ? ((this.state().token?.sub as string | undefined) ?? '') : '',
  );

  readonly displayName = computed(() => {
    const token = this.state().token;
    if (!this.isLoggedIn() || !token) {
      return '';
    }
    const fullName = [token['given_name'], token['family_name']].filter(Boolean).join(' ');
    return (token['name'] || fullName || token['preferred_username'] || '') as string;
  });

  readonly email = computed(() =>
    this.isLoggedIn() ? ((this.state().token?.['email'] as string | undefined) ?? '') : '',
  );

  /**
   * Roles of our own client (`environment.keycloak.clientId`), upper-cased (e.g. `STUDENT`, `COACH`).
   * Realm roles are ignored: the realm is shared with other teams for now.
   */
  // readonly roles = computed<string[]>(() => {
  //   const token = this.state().token;
  //   if (!this.isLoggedIn() || !token) {
  //     return [];
  //   }
  //   const clientRoles = token.resource_access?.[environment.keycloak.clientId]?.roles ?? [];
  //   return [...new Set(clientRoles.map((role) => role.toUpperCase()))];
  // });

  readonly roles = computed(() => {
    const token = this.state().token;

    if (!this.isLoggedIn() || !token) {
      return [];
    }

    const realmRoles = token.realm_access?.roles ?? [];
    return [...new Set((realmRoles.map(
      (role) => role.toUpperCase())))];
  })

  readonly isCoach = computed(() => this.hasRole('COACH'));

  /** How the user is described in the UI: 'coach' or 'student'. */
  readonly roleLabel = computed(() => (this.isCoach() ? 'coach' : 'student'));

  hasRole(role: AppRole | string): boolean {
    return this.roles().includes(role.toUpperCase());
  }

  /** Sends the user to the Keycloak login page; afterwards Keycloak redirects back to `redirectPath`. */
  login(redirectPath: string = LOGIN_REDIRECT_PATH): Promise<void> {
    return this.keycloak.login({ redirectUri: this.absoluteUrl(redirectPath) });
  }

  /**
   * Sends the visitor to the Keycloak registration page; once registered they are logged in
   * and Keycloak redirects back to `redirectPath`.
   */
  register(redirectPath: string = LOGIN_REDIRECT_PATH): Promise<void> {
    return this.keycloak.register({ redirectUri: this.absoluteUrl(redirectPath) });
  }

  /** Ends the Keycloak session and returns to the home page. */
  logout(): Promise<void> {
    return this.keycloak.logout({ redirectUri: this.absoluteUrl('/') });
  }

  private absoluteUrl(path: string): string {
    return this.document.location.origin + (path.startsWith('/') ? path : '/' + path);
  }
}
