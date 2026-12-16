import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CurrentUser } from '../../core/user/current-user.service';

/** One user's record, read by a coach (`UserDto`). */
export type User = CurrentUser;

export const userUrl = (userId: string) => `/api/users/${encodeURIComponent(userId)}`;

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);

  /** Another user's profile. Coaches only (GET /api/users/{id}). */
  getUser(userId: string): Observable<User> {
    return this.http.get<User>(userUrl(userId));
  }
}
