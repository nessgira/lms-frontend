import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CourseModules } from './course-modules';
import { modulesUrl } from '../module.service';
import { Module } from '../module.model';
import { COURSES_URL } from '../../courses/course.service';

describe('CourseModules', () => {
  const courseId = 'course-1';
  const courseUrl = `${COURSES_URL}/${courseId}`;
  let fixture: ComponentFixture<CourseModules>;
  let el: HTMLElement;
  let http: HttpTestingController;

  const items = () =>
    Array.from(el.querySelectorAll('.module-list__item')).map((e) => e.textContent?.trim());

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CourseModules],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(CourseModules);
    fixture.componentRef.setInput('courseId', courseId);
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('shows the course name and all its modules', async () => {
    expect(el.textContent).toContain('Loading modules…');

    const modules: Module[] = [
      { id: 'm1', name: 'Java Fundamentals', courseId },
      { id: 'm2', name: 'Spring Boot', courseId },
    ];
    http.expectOne(courseUrl).flush({ id: courseId, name: 'Java Backend' });
    const req = http.expectOne(modulesUrl(courseId));
    expect(req.request.method).toBe('GET');
    req.flush(modules);
    await fixture.whenStable();

    expect(el.querySelector('h1')?.textContent).toBe('Java Backend');
    expect(items()).toEqual(['Java Fundamentals', 'Spring Boot']);
  });

  it('says so when the course has no modules', async () => {
    http.expectOne(courseUrl).flush({ id: courseId, name: 'Java Backend' });
    http.expectOne(modulesUrl(courseId)).flush([]);
    await fixture.whenStable();

    expect(el.textContent).toContain('This course has no modules yet.');
  });

  it('shows the backend error when the course does not exist', async () => {
    const notFound = { status: 404, statusText: 'Not Found' };
    http.expectOne(courseUrl).flush({ detail: 'Course not found' }, notFound);
    // forkJoin cancels the modules request as soon as the course request fails
    expect(http.expectOne(modulesUrl(courseId)).cancelled).toBe(true);
    await fixture.whenStable();

    expect(el.querySelector('.error-backend')?.textContent).toContain('Course not found');
  });
});
