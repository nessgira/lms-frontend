import { Routes } from '@angular/router';
import {canActivateAuthRole} from './core/auth/auth.guard';
import {App} from './app';
import {AuthDebug} from './core/auth/auth-debug';

export const routes: Routes = [
  { path: '', component: AuthDebug},
  { path: 'profile', component: App, canActivate: [canActivateAuthRole], data: { role: 'STUDENT' } },
  { path: 'classes/new', component: App, canActivate: [canActivateAuthRole], data: { role: 'COACH' } },
];
