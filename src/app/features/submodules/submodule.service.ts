import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { moduleUrl } from '../modules/module.service';
import { CreateSubmoduleRequest, Submodule, UpdateSubmoduleRequest } from './submodule.model';

/** The submodule library: all submodules, linked to a module or not. */
export const SUBMODULES_URL = '/api/submodules';

/** One submodule of the library. */
export const submoduleUrl = (submoduleId: string) =>
  `${SUBMODULES_URL}/${encodeURIComponent(submoduleId)}`;

/** The submodules linked to one module, in the order of that module. */
export const submodulesUrl = (moduleId: string) => `${moduleUrl(moduleId)}/submodules`;

/** The submodules of all modules of one course. */
export const courseSubmodulesUrl = (courseId: string) =>
  `/api/courses/${encodeURIComponent(courseId)}/submodules`;

/** The submodules of one module of one course; 404 when the module is not part of it. */
export const courseModuleSubmodulesUrl = (courseId: string, moduleId: string) =>
  `${courseSubmodulesUrl(courseId)}?moduleId=${encodeURIComponent(moduleId)}`;

/** One submodule of one course; 404 when it is not part of that course. */
export const courseSubmoduleUrl = (courseId: string, submoduleId: string) =>
  `${courseSubmodulesUrl(courseId)}/${encodeURIComponent(submoduleId)}`;

/** API client for the submodules of the backend. */
@Injectable({ providedIn: 'root' })
export class SubmoduleService {
  private readonly http = inject(HttpClient);

  /** All submodules, sorted by name. Coaches only. */
  getSubmodules(): Observable<Submodule[]> {
    return this.http.get<Submodule[]>(SUBMODULES_URL);
  }

  /** One submodule. Coaches only (`SubmoduleController`). */
  getSubmodule(submoduleId: string): Observable<Submodule> {
    return this.http.get<Submodule>(submoduleUrl(submoduleId));
  }

  /** The submodules of one module. Coaches only. */
  getSubmodulesForModule(moduleId: string): Observable<Submodule[]> {
    return this.http.get<Submodule[]>(submodulesUrl(moduleId));
  }

  /**
   * The submodules of one course (`CourseSubmoduleController`). Coaches, and students who
   * may see that course.
   */
  getSubmodulesForCourse(courseId: string): Observable<Submodule[]> {
    return this.http.get<Submodule[]>(courseSubmodulesUrl(courseId));
  }

  /**
   * The submodules of one module of a course, in the order of the module
   * (`CourseSubmoduleController`, `?moduleId=`). Coaches, and students who may see that course.
   */
  getSubmodulesForCourseModule(courseId: string, moduleId: string): Observable<Submodule[]> {
    return this.http.get<Submodule[]>(courseModuleSubmodulesUrl(courseId, moduleId));
  }

  /**
   * One submodule of a course (`CourseSubmoduleController`). Coaches, and students who may see
   * that course. The backend answers 404 when the submodule is not part of the course.
   */
  getSubmoduleForCourse(courseId: string, submoduleId: string): Observable<Submodule> {
    return this.http.get<Submodule>(courseSubmoduleUrl(courseId, submoduleId));
  }

  /** Removes the submodule from the module; the submodule itself is never deleted. Coaches only. */
  unlinkFromModule(moduleId: string, submoduleId: string): Observable<void> {
    return this.http.delete<void>(`${submodulesUrl(moduleId)}/${encodeURIComponent(submoduleId)}`);
  }

  /** Links an existing submodule to a module, at the end. Idempotent. Coaches only. */
  linkToModule(moduleId: string, submoduleId: string): Observable<void> {
    return this.http.put<void>(
      `${submodulesUrl(moduleId)}/${encodeURIComponent(submoduleId)}`,
      null,
    );
  }

  /** Renames a submodule; the new name shows in every module it is linked to. Coaches only. */
  updateSubmodule(submoduleId: string, request: UpdateSubmoduleRequest): Observable<Submodule> {
    return this.http.put<Submodule>(submoduleUrl(submoduleId), request);
  }

  /** Creates a submodule; with a `moduleId` it is linked to that module right away. Coaches only. */
  createSubmodule(request: CreateSubmoduleRequest): Observable<Submodule> {
    return this.http.post<Submodule>(SUBMODULES_URL, request);
  }
}
