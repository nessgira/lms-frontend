import { Routes } from '@angular/router';
import { Home } from './features/home/home';
import { Profile } from './features/account/profile/profile';
import { Forbidden } from './features/forbidden/forbidden';
import {
  authGuard,
  loginRedirectGuard,
  registerRedirectGuard,
  roleGuard,
} from './core/auth/auth.guard';
import { EditProfile } from './features/account/edit-profile/edit-profile';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'login', canActivate: [loginRedirectGuard], children: [] }, // No login page of our own for now: /login starts the Keycloak login
  { path: 'register', canActivate: [registerRedirectGuard], children: [] }, // Same for registering: /register opens the Keycloak registration page
  { path: './features/account/profile', component: Profile, canActivate: [authGuard] },
  {
    path: 'profile/edit',
    loadComponent: () =>
      import('./features/account/edit-profile/edit-profile').then((m) => m.EditProfile),
    canActivate: [authGuard],
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
    canActivate: [roleGuard('COACH')],
  },
  {
    path: 'courses/new',
    loadComponent: () =>
      import('./features/courses/create-course/create-course').then((m) => m.CreateCourse),
    canActivate: [roleGuard('COACH')],
  },
  { path: 'forbidden', component: Forbidden },
];
