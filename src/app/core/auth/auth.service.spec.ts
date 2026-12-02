import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { KeycloakTestController } from '../../../testing/keycloak-mock';

describe('AuthService', () => {
  let kc: KeycloakTestController;
  let auth: AuthService;

  beforeEach(() => {
    kc = new KeycloakTestController();
    TestBed.configureTestingModule({ providers: [kc.providers] });
    auth = TestBed.inject(AuthService);
  });

  describe('when logged out', () => {
    it('is not logged in and has no user data', () => {
      expect(auth.isLoggedIn()).toBe(false);
      expect(auth.displayName()).toBe('');
      expect(auth.email()).toBe('');
      expect(auth.roles()).toEqual([]);
      expect(auth.isCoach()).toBe(false);
    });

    it('ignores a stale token', () => {
      kc.keycloak.tokenParsed = { name: 'Stale' };
      expect(auth.displayName()).toBe('');
      expect(auth.roles()).toEqual([]);
    });
  });

  describe('when logged in', () => {
    it('exposes the user name, email and roles', () => {
      kc.loginAs({ name: 'Jane Doe', clientRoles: ['student'] });
      expect(auth.isLoggedIn()).toBe(true);
      expect(auth.displayName()).toBe('Jane Doe');
      expect(auth.email()).toBe('jane@example.com');
      expect(auth.roles()).toEqual(['STUDENT']);
      expect(auth.hasRole('STUDENT')).toBe(true);
      expect(auth.roleLabel()).toBe('student');
    });

    it('recognises coaches by client role, in any case', () => {
      kc.loginAs({ clientRoles: ['coach'] });
      expect(auth.isCoach()).toBe(true);
      expect(auth.roleLabel()).toBe('coach');
    });

    it('ignores realm roles and roles of other clients', () => {
      kc.loginAs({
        clientRoles: ['STUDENT'],
        realmRoles: ['COACH', 'offline_access'],
        extra: {
          resource_access: {
            'lms-winxclub-frontend': { roles: ['STUDENT'] },
            'other-team-client': { roles: ['COACH'] },
          },
        },
      });
      expect(auth.roles()).toEqual(['STUDENT']);
      expect(auth.isCoach()).toBe(false);
    });

    it('falls back to first + last name, then to the username', () => {
      kc.loginAs({ name: '', extra: { given_name: 'Jane', family_name: 'Doe' } });
      expect(auth.displayName()).toBe('Jane Doe');

      kc.loginAs({ name: '', extra: { preferred_username: 'jdoe' } });
      expect(auth.displayName()).toBe('jdoe');
    });

    it('handles a token without roles or email', () => {
      kc.loginAs({
        extra: { realm_access: undefined, resource_access: undefined, email: undefined },
      });
      expect(auth.roles()).toEqual([]);
      expect(auth.email()).toBe('');
      expect(auth.roleLabel()).toBe('student');
    });

    it('updates when the user logs out', () => {
      kc.loginAs();
      kc.logOut();
      expect(auth.isLoggedIn()).toBe(false);
      expect(auth.displayName()).toBe('');
    });
  });

  describe('login / logout', () => {
    it('logs in and comes back on /profile by default', async () => {
      await auth.login();
      expect(kc.keycloak.login).toHaveBeenCalledWith({
        redirectUri: `${window.location.origin}/profile`,
      });
    });

    it('can come back on another page', async () => {
      await auth.login('courses/1');
      expect(kc.keycloak.login).toHaveBeenCalledWith({
        redirectUri: `${window.location.origin}/courses/1`,
      });
    });

    it('logs out and returns to the home page', async () => {
      await auth.logout();
      expect(kc.keycloak.logout).toHaveBeenCalledWith({
        redirectUri: `${window.location.origin}/`,
      });
    });
  });
});
