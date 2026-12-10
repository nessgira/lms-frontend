import {moduleUrl} from '../modules/module.service';
import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {CreateSubmoduleRequest, Submodule} from './submodule.model';
import {Observable} from 'rxjs';

export const SUBMODULES_URL = '/api/submodules';

export const submodulesUrl = (moduleId: string) => `${moduleUrl(moduleId)}/submodules`;

@Injectable({providedIn: 'root'})
export class SubmoduleService {
  private readonly http = inject(HttpClient);

  getSubmodules(): Observable<Submodule[]> {
    return this.http.get<Submodule[]>(SUBMODULES_URL);
  }

  getSubmodulesForModule(moduleId: string): Observable<Submodule[]> {
    return this.http.get<Submodule[]>(submodulesUrl(moduleId));
  }

  createSubmodule(request: CreateSubmoduleRequest): Observable<Submodule> {
    return this.http.post<Submodule>(SUBMODULES_URL, request)
  }
}
