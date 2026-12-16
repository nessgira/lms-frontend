import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {User} from './user.model';

export const USERS_URL = '/api/users';

@Injectable({ providedIn: 'root'})
export class UserService {
  private readonly http = inject(HttpClient);

  /** One user's profile (CLA-3). Coaches only: 403 for anyone else, 404 for an unknown id. */
  getUser(userId: string): Observable<User> {
    return this.http.get<User>(`${USERS_URL}/${userId}`);
  }
}
