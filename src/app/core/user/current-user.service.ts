import { effect, inject, Injectable, signal, untracked } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, Subscription, tap } from 'rxjs';
import { AuthService } from '../auth/auth.service';

/** Our own user record, as returned by the backend (`UserDto`). */
export interface CurrentUser {
  id: string;
  displayName: string;
  email: string;
  role: 'STUDENT' | 'COACH' | 'ADMIN';
}

/** Body of `PUT /api/users/me` (`UpdateUserRequest` in the backend). */
export interface UpdateProfileRequest {
  displayName: string;
  email: string;
}

export const CURRENT_USER_URL = '/api/users/me';

/**
 * Keeps our own database in sync with Keycloak: as soon as a user is logged in
 * (also right after registering on the Keycloak page), `POST /api/users/me` creates
 * their user record, or updates name and email if it already exists.
 *
 * Runs once per logged-in user, not on every token refresh. Started at app start-up
 * (see `app.config.ts`).
 */
@Injectable({ providedIn: 'root' })
export class CurrentUserService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  private readonly _user = signal<CurrentUser | null>(null);
  private readonly _error = signal<HttpErrorResponse | null>(null);
  private request?: Subscription;

  /** The logged-in user's record in our database; `null` when logged out or not loaded yet. */
  readonly user = this._user.asReadonly();
  /** Set when the backend could not save or return the user. */
  readonly error = this._error.asReadonly();

  constructor() {
    // `userId` only changes on login, logout or a switch of user, not on token refreshes.
    effect(() => {
      const userId = this.auth.userId();
      untracked(() => (userId ? this.provision() : this.clear()));
    });
  }

  /** Saves the changed profile (ACC-4) and keeps the backend's answer as the current user. */
  updateProfile(request: UpdateProfileRequest): Observable<CurrentUser> {
    return this.http
      .put<CurrentUser>(CURRENT_USER_URL, request)
      .pipe(tap((user) => this._user.set(user)));
  }

  private provision(): void {
    this.request?.unsubscribe();
    this._error.set(null);
    this.request = this.http.post<CurrentUser>(CURRENT_USER_URL, null).subscribe({
      next: (user) => this._user.set(user),
      error: (error: HttpErrorResponse) => {
        console.error('Could not save the logged-in user in the backend', error);
        this._user.set(null);
        this._error.set(error);
      },
    });
  }

  private clear(): void {
    this.request?.unsubscribe();
    this._user.set(null);
    this._error.set(null);
  }
}
