[![Frontend CI](https://github.com/nessgira/lms-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/nessgira/lms-frontend/actions/workflows/ci.yml)

# LmsFrontend

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.0.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Authentication (Keycloak)

Login and registration are handled by Keycloak (realm and client in `src/environments/environment.ts`); there is no login or register form in this app.

- Roles (`STUDENT`, `COACH`) are **client roles** of `lms-winxclub-frontend`, not realm roles: the realm is shared with other teams. Realm roles are ignored by the app.
- `AuthService` (`src/app/core/auth/auth.service.ts`) exposes the login state as signals (`isLoggedIn`, `displayName`, `email`, `roles`, `isCoach`) and has `login(redirectPath = '/profile')`, `register(redirectPath = '/profile')` and `logout()`. Use it instead of talking to `keycloak-js` directly.
- Route guards (`src/app/core/auth/auth.guard.ts`):
  - `authGuard`: logged-out users are sent to the Keycloak login and come back to the page they asked for.
  - `roleGuard('COACH')`: like `authGuard`, but logged-in users without the role are sent to `/forbidden`.
  - `/login` has no page of its own: it starts the Keycloak login (or goes to `/profile` when already logged in).
  - `/register` works the same way: it opens the Keycloak registration page (or goes to `/profile` when already logged in).
- Our own user record: `CurrentUserService` (`src/app/core/user/current-user.service.ts`) calls `POST /api/users/me` once a user is logged in (also right after registering). The backend creates the user (role from the token, e.g. `STUDENT`) or updates name and email. The result is in `currentUser.user()`. If the call fails, the layout shows the error above the page.
- Only requests to `environment.apiUrl` (or relative `/api/...` urls, through the dev proxy) get the `Authorization: Bearer <token>` header. The token is refreshed before such a request and when it expires, as long as the user was active in the last 15 minutes.
- In unit tests, use `KeycloakTestController` / `provideKeycloakMock()` from `src/testing/keycloak-mock.ts`.

### Keycloak realm settings (done by hand in the admin console)

- Client `lms-winxclub-frontend`: valid redirect URIs and web origins must include the app url (e.g. `http://localhost:4200/*`), so `silent-check-sso.html` and the redirect to `/profile` are allowed.
- Registration: **Realm settings → Login → User registration** on (and **Login with email**). Keycloak's own page validates required fields, email format, matching passwords and already registered emails.
- New users get the `STUDENT` **client role** of `lms-winxclub-frontend` via **Realm settings → User registration → Default roles**. Without it the backend refuses to save the user (403).
- Wrong password / unknown account message: **Realm settings → Localization → Realm overrides**, language English, key `invalidUserMessage`, value `Invalid credentials`. Note: this override applies to the whole realm, so other teams' login pages get the same message.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
