import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthGuardData, createAuthGuard } from 'keycloak-angular';
import { environment } from '../../../environments/environment';
import { AppRole, AuthService } from './auth.service';

// Only roles of our own client count: realm roles are shared with other teams in the realm.
const clientRoles = ({ grantedRoles }: AuthGuardData): string[] =>
  (grantedRoles.resourceRoles[environment.keycloak.clientId] ?? []).map((role) =>
    role.toUpperCase(),
  );

/** Only for logged-in users; anyone else is sent to the Keycloak login page and back to this url. */
export const authGuard: CanActivateFn = createAuthGuard<CanActivateFn>(
  async (_route, state, { authenticated }) => {
    if (authenticated) {
      return true;
    }
    await inject(AuthService).login(state.url);
    return false;
  },
);

/** Only for logged-in users with `role`; logged-in users without it go to /forbidden. */
export const roleGuard = (role: AppRole): CanActivateFn =>
  createAuthGuard<CanActivateFn>(async (_route, state, authData) => {
    if (!authData.authenticated) {
      await inject(AuthService).login(state.url);
      return false;
    }
    return clientRoles(authData).includes(role) || inject(Router).parseUrl('/forbidden');
  });

/**
 * Route `/login` has no page of its own any more: it starts the Keycloak login
 * (so existing links keep working), or goes straight to the profile if already logged in.
 */
export const loginRedirectGuard: CanActivateFn = createAuthGuard<CanActivateFn>(
  async (_route, _state, { authenticated }) => {
    if (authenticated) {
      return inject(Router).parseUrl('/profile');
    }
    await inject(AuthService).login();
    return false;
  },
);
