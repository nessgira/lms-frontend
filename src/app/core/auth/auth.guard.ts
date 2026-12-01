import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import Keycloak from 'keycloak-js';
import { AuthGuardData, createAuthGuard } from 'keycloak-angular';
import { environment } from '../../../environments/environment';

const isAccessAllowed = async (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot,
  authData: AuthGuardData
): Promise<boolean | UrlTree> => {

  const keycloak = inject(Keycloak);
  const router = inject(Router);
  const { authenticated, grantedRoles } = authData;

  if (!authenticated) {
    await keycloak.login({ redirectUri: window.location.origin + state.url });
    return false;
  }

  const requiredRole = route.data['role'] as string | undefined;
  const clientRoles = grantedRoles.resourceRoles[environment.keycloak.clientId] ?? [];

  if (!requiredRole || clientRoles.includes(requiredRole)) {
    return true;
  }
  return router.parseUrl('/forbidden');
};

export const canActivateAuthRole = createAuthGuard<CanActivateFn>(isAccessAllowed);
