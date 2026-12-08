import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CURRENT_USER_URL, CurrentUser, CurrentUserService } from './current-user.service';
import { KeycloakTestController } from '../../../testing/keycloak-mock';

describe('CurrentUserService', () => {
  let kc: KeycloakTestController;
  let http: HttpTestingController;
  let service: CurrentUserService;

  const jane: CurrentUser = {
    id: 'db-id',
    displayName: 'Jane Doe',
    email: 'jane@example.com',
    role: 'STUDENT',
  };

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    kc = new KeycloakTestController();
    TestBed.configureTestingModule({
      providers: [kc.providers, provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(CurrentUserService);
    TestBed.tick();
  });

  afterEach(() => http.verify());

  const login = (id = 'jane-id') => {
    kc.loginAs({ id });
    TestBed.tick();
  };

  it('does not call the backend while logged out', () => {
    http.expectNone(CURRENT_USER_URL);
    expect(service.user()).toBeNull();
  });

  it('saves the user in the backend after login (or registration) and keeps the result', () => {
    login();

    const req = http.expectOne(CURRENT_USER_URL);
    expect(req.request.method).toBe('POST');
    req.flush(jane, { status: 201, statusText: 'Created' });

    expect(service.user()).toEqual(jane);
    expect(service.error()).toBeNull();
  });

  it('does not call the backend again on a token refresh', () => {
    login();
    http.expectOne(CURRENT_USER_URL).flush(jane);

    kc.refreshToken();
    TestBed.tick();

    http.expectNone(CURRENT_USER_URL);
    expect(service.user()).toEqual(jane);
  });

  it('clears the user on logout', () => {
    login();
    http.expectOne(CURRENT_USER_URL).flush(jane);

    kc.logOut();
    TestBed.tick();

    expect(service.user()).toBeNull();
  });

  it('saves again when another user logs in', () => {
    login('jane-id');
    http.expectOne(CURRENT_USER_URL).flush(jane);

    login('carl-id');
    http.expectOne(CURRENT_USER_URL).flush({ ...jane, id: 'carl-db-id' });

    expect(service.user()?.id).toBe('carl-db-id');
  });

  it('cancels the pending request when another user logs in', () => {
    login('jane-id');
    const first = http.expectOne(CURRENT_USER_URL);

    login('carl-id');
    expect(first.cancelled).toBe(true);
    http.expectOne(CURRENT_USER_URL).flush({ ...jane, id: 'carl-db-id' });

    expect(service.user()?.id).toBe('carl-db-id');
  });

  it('cancels the pending request on logout, so a late answer cannot log the user back in', () => {
    login();
    const pending = http.expectOne(CURRENT_USER_URL);

    kc.logOut();
    TestBed.tick();

    expect(pending.cancelled).toBe(true);
    expect(service.user()).toBeNull();
  });

  it('exposes the error when the backend refuses the user', () => {
    login();
    http
      .expectOne(CURRENT_USER_URL)
      .flush({ message: 'missing valid role' }, { status: 403, statusText: 'Forbidden' });

    expect(service.user()).toBeNull();
    expect(service.error()?.status).toBe(403);
    expect(console.error).toHaveBeenCalled();
  });

  it('clears an earlier error on logout', () => {
    login();
    http.expectOne(CURRENT_USER_URL).flush(null, { status: 500, statusText: 'Server Error' });

    kc.logOut();
    TestBed.tick();

    expect(service.error()).toBeNull();
  });

  it('saves a changed profile and keeps the answer as the current user', () => {
    login();
    http.expectOne(CURRENT_USER_URL).flush(jane);
    const request = { displayName: 'Jane D.', email: 'jane@example.com' };

    service.updateProfile(request).subscribe();

    const req = http.expectOne(CURRENT_USER_URL);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(request);
    req.flush({ ...jane, displayName: 'Jane D.' });
    expect(service.user()?.displayName).toBe('Jane D.');
  });
});
