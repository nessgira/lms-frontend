import { Routes } from '@angular/router';
import { Home } from './features/home/home';
import { Profile } from './features/profile/profile';
import { Forbidden } from './features/forbidden/forbidden';
import { authGuard, loginRedirectGuard, registerRedirectGuard } from './core/auth/auth.guard';
import { Dashboard } from './features/dashboard/dashboard';
import { CreateCourse } from './features/courses/create-course/create-course';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'login', canActivate: [loginRedirectGuard], children: [] }, // No login page of our own for now: /login starts the Keycloak login
  { path: 'register', canActivate: [registerRedirectGuard], children: [] }, // Same for registering: /register opens the Keycloak registration page
  { path: 'profile', component: Profile, canActivate: [authGuard] },
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'courses/new', component: CreateCourse, canActivate: [authGuard] },
  { path: 'forbidden', component: Forbidden },
];
