/** A user as returned by GET /api/users/{userId} (UserDto). */
export interface User {
  id: string;
  displayName: string;
  email: string;
  role: 'STUDENT' | 'COACH' | 'ADMIN';
}
