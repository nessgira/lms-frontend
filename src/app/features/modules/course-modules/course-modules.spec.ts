import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CourseModules } from './course-modules';
import { modulesUrl } from '../module.service';
import { Module } from '../module.model';

describe('CourseModules', () => {
  const courseId = 'course-1';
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

  it('shows all modules of the course', async () => {
    expect(el.textContent).toContain('Loading modules…');

    const modules: Module[] = [
      { id: 'm1', name: 'Java Fundamentals', courseId },
      { id: 'm2', name: 'Spring Boot', courseId },
    ];
    const req = http.expectOne(modulesUrl(courseId));
    expect(req.request.method).toBe('GET');
    req.flush(modules);
    await fixture.whenStable();

    expect(items()).toEqual(['Java Fundamentals', 'Spring Boot']);
  });

  it('says so when the course has no modules', async () => {
    http.expectOne(modulesUrl(courseId)).flush([]);
    await fixture.whenStable();

    expect(el.textContent).toContain('This course has no modules yet.');
  });

  it('shows the backend error when the course does not exist', async () => {
    http
      .expectOne(modulesUrl(courseId))
      .flush({ detail: 'Course not found' }, { status: 404, statusText: 'Not Found' });
    await fixture.whenStable();

    expect(el.querySelector('.error-backend')?.textContent).toContain('Course not found');
  });
});
