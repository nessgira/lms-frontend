import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ClassGroup,
  ClassGroupOverview,
  CreateClassRequest,
  Enrollment,
  StudentProgress,
} from './classes.model';

export const CLASSES_URL = '/api/class-groups';
export const MY_CLASSES_URL = '/api/class-groups/mine';

@Injectable({ providedIn: 'root' })
export class ClassesService {
  private readonly http = inject(HttpClient);

  createClass(request: CreateClassRequest): Observable<ClassGroup> {
    return this.http.post<ClassGroup>(CLASSES_URL, request);
  }

  /** All classes, so a student can pick one to join. */
  getAllClasses(): Observable<ClassGroup[]> {
    return this.http.get<ClassGroup[]>(CLASSES_URL);
  }

  /** The classes the logged-in student is enrolled in. */
  getMyClasses(): Observable<ClassGroup[]> {
    return this.http.get<ClassGroup[]>(MY_CLASSES_URL);
  }

  /** Enrolls the logged-in student in a class. */
  joinClass(classGroupId: string): Observable<Enrollment> {
    return this.http.post<Enrollment>(`${CLASSES_URL}/${classGroupId}/enrollments`, null);
  }

  /** How far every student of a class is in its course. Only coaches of the class (403 otherwise). */
  getClassProgress(classGroupId: string): Observable<StudentProgress[]> {
    return this.http.get<StudentProgress[]>(`${CLASSES_URL}/${classGroupId}/progress`);
  }

  /** Links a course to a class, or swaps its course. Only coaches of the class (403 otherwise). */
  linkCourse(classGroupId: string, courseId: string): Observable<void> {
    return this.http.put<void>(`${CLASSES_URL}/${classGroupId}/course`, { courseId });
  }

  /** One class with its coaches and students (CLA-3). Only members of the class may read it (403 otherwise). */
  getClassOverview(classGroupId: string): Observable<ClassGroupOverview> {
    return this.http.get<ClassGroupOverview>(`${CLASSES_URL}/${classGroupId}`);
  }
}
