import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Course, CreateCourseRequest, UpdateCourseRequest } from './course.model';

export const COURSES_URL = '/api/courses';

/** API client for the courses of the backend. */
@Injectable({ providedIn: 'root' })
export class CourseService {
  private readonly http = inject(HttpClient);

  getCourses(): Observable<Course[]> {
    return this.http.get<Course[]>(COURSES_URL);
  }

  getCourse(id: string): Observable<Course> {
    return this.http.get<Course>(`${COURSES_URL}/${encodeURIComponent(id)}`);
  }

  createCourse(request: CreateCourseRequest): Observable<Course> {
    return this.http.post<Course>(COURSES_URL, request);
  }

  updateCourse(id: string, request: UpdateCourseRequest): Observable<Course> {
    return this.http.put<Course>(`${COURSES_URL}/${encodeURIComponent(id)}`, request);
  }
}
