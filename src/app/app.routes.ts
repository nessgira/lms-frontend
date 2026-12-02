import { Routes } from '@angular/router';
import { Home } from './features/home/home';
import {canActivateAuthRole} from './core/auth/auth.guard';
import {App} from './app';
import {AuthDebug} from './core/auth/auth-debug';
import {AuthDebugProtected} from './core/auth/auth-debug-protected';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'login', component: AuthDebug},
  { path: 'authenticated-only', component: AuthDebugProtected, canActivate: [canActivateAuthRole]}
];
