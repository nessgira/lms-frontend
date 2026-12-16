import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import {
  NavigationEnd,
  provideRouter,
  Router,
  withComponentInputBinding,
  withNavigationErrorHandler,
} from '@angular/router';
import { filter, first } from 'rxjs';
import { clearStaleChunkFlag, reloadOnStaleChunk } from './core/routing/stale-chunk';
import {
  provideKeycloak,
  withAutoRefreshToken,
  AutoRefreshTokenService,
  UserActivityService,
  includeBearerTokenInterceptor,
  INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG,
} from 'keycloak-angular';
import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { environment } from '../environments/environment';
import { backendBearerCondition } from './core/auth/auth.interceptor';
import { apiBaseUrlInterceptor } from './core/http/api-base-url.interceptor';
import { CurrentUserService } from './core/user/current-user.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideKeycloak({
      config: environment.keycloak,
      initOptions: {
        onLoad: 'check-sso',
        pkceMethod: 'S256',
        silentCheckSsoRedirectUri: new URL('silent-check-sso.html', document.baseURI).href,
        checkLoginIframe: false,
      },
      // Refreshes the access token when it expires, as long as the user was active
      // in the last 15 minutes; otherwise the user is logged out and lands on the home page
      // (without a redirectUri Keycloak would send them back to the protected page they were on,
      // which starts the login again).
      // The bearer interceptor also refreshes the token (if needed) before each backend call.
      features: [
        withAutoRefreshToken({
          onInactivityTimeout: 'logout',
          sessionTimeout: 15 * 60 * 1000,
          logoutOptions: { redirectUri: new URL('./', document.baseURI).href },
        }),
      ],
      providers: [AutoRefreshTokenService, UserActivityService],
    }),
    {
      provide: INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG,
      useValue: [backendBearerCondition(environment.apiUrl)],
    },
    // First make /api/... absolute (no dev-server proxy on GitHub Pages), then add the Bearer token
    provideHttpClient(withInterceptors([apiBaseUrlInterceptor, includeBearerTokenInterceptor])),
    provideRouter(
      routes,
      withComponentInputBinding(), // route params (e.g. :courseId) become component inputs
      // After a new deploy, an open (or cached) old version asks for chunks that are gone: reload once
      withNavigationErrorHandler(reloadOnStaleChunk()),
    ),
    // Once a navigation works, the version is current: a later deploy may reload again
    provideAppInitializer(() => {
      inject(Router)
        .events.pipe(
          filter((event) => event instanceof NavigationEnd),
          first(),
        )
        .subscribe(() => clearStaleChunkFlag());
    }),
    // Saves the logged-in user in our database (also right after registering)
    provideAppInitializer(() => {
      inject(CurrentUserService);
    }),
  ],
};
