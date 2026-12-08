import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Module } from './module.model';

export const modulesUrl = (courseId: string) =>
  `/api/courses/${encodeURIComponent(courseId)}/modules`;

@Injectable({ providedIn: 'root' })
export class ModuleService {
  private readonly http = inject(HttpClient);

  getModulesForCourse(courseId: string): Observable<Module[]> {
    return this.http.get<Module[]>(modulesUrl(courseId));
  }
}
