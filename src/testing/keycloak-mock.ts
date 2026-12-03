import { Provider, signal, WritableSignal } from '@angular/core';
import Keycloak, { KeycloakTokenParsed } from 'keycloak-js';
import { KEYCLOAK_EVENT_SIGNAL, KeycloakEvent, KeycloakEventType } from 'keycloak-angular';
import { environment } from '../environments/environment';

export interface KeycloakMock {
  authenticated: boolean;
  tokenParsed?: KeycloakTokenParsed;
  realmAccess?: KeycloakTokenParsed['realm_access'];
  resourceAccess?: KeycloakTokenParsed['resource_access'];
  login: ReturnType<typeof vi.fn>;
  register: ReturnType<typeof vi.fn>;
  logout: ReturnType<typeof vi.fn>;
  updateToken: ReturnType<typeof vi.fn>;
}

export interface KeycloakTestUser {
  /** Keycloak id (`sub`) of the user. */
  id?: string;
  name?: string;
  clientRoles?: string[];
  realmRoles?: string[];
  extra?: Record<string, unknown>;
}

/**
 * Fake Keycloak for unit tests. Use `loginAs()` / `logOut()` to change the state;
 * they also emit a Keycloak event so the AuthService signals update.
 */
export class KeycloakTestController {
  readonly keycloak: KeycloakMock = {
    authenticated: false,
    tokenParsed: undefined,
    login: vi.fn().mockResolvedValue(undefined),
    register: vi.fn().mockResolvedValue(undefined),
    logout: vi.fn().mockResolvedValue(undefined),
    updateToken: vi.fn().mockResolvedValue(true),
  };
  readonly events: WritableSignal<KeycloakEvent> = signal({
    type: KeycloakEventType.Ready,
    args: false,
  });

  loginAs({
    id = 'jane-id',
    name = 'Jane Doe',
    clientRoles = ['STUDENT'],
    realmRoles = [],
    extra = {},
  }: KeycloakTestUser = {}): void {
    this.keycloak.authenticated = true;
    this.keycloak.tokenParsed = {
      sub: id,
      name,
      preferred_username: 'jane',
      email: 'jane@example.com',
      realm_access: { roles: realmRoles },
      resource_access: { [environment.keycloak.clientId]: { roles: clientRoles } },
      ...extra,
    };
    this.keycloak.realmAccess = this.keycloak.tokenParsed.realm_access;
    this.keycloak.resourceAccess = this.keycloak.tokenParsed.resource_access;
    this.events.set({ type: KeycloakEventType.AuthSuccess });
  }

  /** Simulates a token refresh: same user, new token object, new Keycloak event. */
  refreshToken(): void {
    this.keycloak.tokenParsed = { ...this.keycloak.tokenParsed };
    this.events.set({ type: KeycloakEventType.AuthRefreshSuccess });
  }

  logOut(): void {
    this.keycloak.authenticated = false;
    this.keycloak.tokenParsed = undefined;
    this.keycloak.realmAccess = undefined;
    this.keycloak.resourceAccess = undefined;
    this.events.set({ type: KeycloakEventType.AuthLogout });
  }

  get providers(): Provider[] {
    return [
      { provide: Keycloak, useValue: this.keycloak },
      { provide: KEYCLOAK_EVENT_SIGNAL, useValue: this.events },
    ];
  }
}

/** Providers for tests that don't care about the login state (logged out). */
export const provideKeycloakMock = (): Provider[] => new KeycloakTestController().providers;
