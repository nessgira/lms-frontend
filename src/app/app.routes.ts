import { Routes } from '@angular/router';
import { Home } from './features/home/home';
import { Profile } from './features/profile/profile';
import { Forbidden } from './features/forbidden/forbidden';
import { authGuard, loginRedirectGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  { path: '', component: Home },
  // No login page of our own: /login starts the Keycloak login (links from other pages keep working)
  { path: 'login', canActivate: [loginRedirectGuard], children: [] },
  { path: 'profile', component: Profile, canActivate: [authGuard] },
  { path: 'forbidden', component: Forbidden },
];
