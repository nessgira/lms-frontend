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
      expect(auth.userId()).toBe('');
    });

    it('opens the Keycloak registration page, returning to /profile', async () => {
      await auth.register();
      expect(kc.keycloak.register).toHaveBeenCalledWith({
        redirectUri: `${window.location.origin}/profile`,
      });
    });
  });

  describe('when logged in', () => {
    it('exposes the user name, email and roles', () => {
      kc.loginAs({ id: 'jane-id', name: 'Jane Doe', clientRoles: ['student'] });
      expect(auth.isLoggedIn()).toBe(true);
      expect(auth.userId()).toBe('jane-id');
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
  });
});
