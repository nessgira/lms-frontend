import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import {
  INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG,
  includeBearerTokenInterceptor,
} from 'keycloak-angular';
import { backendBearerCondition, backendUrlPattern } from './auth.interceptor';
import { KeycloakTestController } from '../../../testing/keycloak-mock';

const API = 'http://localhost:8080/api';

describe('backendUrlPattern', () => {
  const pattern = backendUrlPattern(API + '/');

  it.each([API, `${API}/`, `${API}/users/me`, `${API}?page=1`, '/api', '/api/health'])(
    'matches backend url %s',
    (url) => expect(pattern.test(url)).toBe(true),
  );

  it.each([
    'http://localhost:8080/apix',
    'http://localhost:8081/api/users',
    'https://keycloak.switchfully.com/realms/x',
    'https://evil.com/?http://localhost:8080/api',
    '/apix',
    '/assets/logo.svg',
  ])('does not match other url %s', (url) => expect(pattern.test(url)).toBe(false));
});

describe('bearer token interceptor', () => {
  let kc: KeycloakTestController;
  let http: HttpClient;
  let backend: HttpTestingController;

  beforeEach(() => {
    kc = new KeycloakTestController();
    (kc.keycloak as unknown as { token: string }).token = 'abc.def.ghi';
    kc.loginAs();
    TestBed.configureTestingModule({
      providers: [
        kc.providers,
        {
          provide: INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG,
          useValue: [backendBearerCondition(API)],
        },
        provideHttpClient(withInterceptors([includeBearerTokenInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  it('adds "Authorization: Bearer <token>" to backend calls, refreshing the token first', async () => {
    const url = `${API}/users/me`;
    const response = firstValueFrom(http.get(url));
    // the interceptor first awaits keycloak.updateToken() before sending the request
    const req = await vi.waitFor(() => backend.expectOne(url));
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc.def.ghi');
    expect(kc.keycloak.updateToken).toHaveBeenCalled();
    req.flush({});
    await response;
  });

  it('does not send the token to other hosts', async () => {
    const response = firstValueFrom(http.get('https://example.com/data'));
    const req = backend.expectOne('https://example.com/data');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
    await response;
  });
});
