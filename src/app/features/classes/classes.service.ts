import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {ClassGroup, CreateClassRequest} from './classes.model';
import {Observable} from 'rxjs';

export const CLASSES_URL = '/api/class-groups'

@Injectable({ providedIn: 'root'})
export class ClassesService {
  private readonly http = inject(HttpClient);

  createClass(request: CreateClassRequest): Observable<ClassGroup> {
    return this.http.post<ClassGroup>(CLASSES_URL, request);
  }

}
