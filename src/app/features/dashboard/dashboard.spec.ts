import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { Observable, of, Subject, throwError } from 'rxjs';
import { Dashboard } from './dashboard';
import { CourseService } from '../courses/course.service';
import { Course } from '../courses/course.model';

describe('Dashboard', () => {
  let fixture: ComponentFixture<Dashboard>;
  let el: HTMLElement;

  const text = (selector: string) =>
    el.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  const courseNames = () =>
    Array.from(el.querySelectorAll('.course-list__item')).map((e) => e.textContent?.trim());

  const render = async (courses$: Observable<Course[]>) => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        { provide: CourseService, useValue: { getCourses: () => courses$ } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Dashboard);
    el = fixture.nativeElement;
    await fixture.whenStable();
  };

  it('given courses, when opened, then lists them', async () => {
    await render(
      of([
        { id: '1', name: 'Java Fundamentals' },
        { id: '2', name: 'Angular Basics' },
      ]),
    );

    expect(courseNames()).toEqual(['Java Fundamentals', 'Angular Basics']);
  });

  it('links every course to its modules', async () => {
    await render(of([{ id: '1', name: 'Java Fundamentals' }]));

    const link = el.querySelector('.course-list__item') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/courses/1');
  });

  it('links the create course button to the create course page', async () => {
    await render(of([]));

    const button = el.querySelector('a.btn-primary') as HTMLAnchorElement;
    expect(button.textContent?.trim()).toBe('Create course');
    expect(button.getAttribute('href')).toBe('/courses/new');
  });

  it('given no courses, when opened, then says so', async () => {
    await render(of([]));

    expect(courseNames()).toEqual([]);
    expect(text('.dashboard__status')).toBe('There are no courses yet. Create the first one.');
  });

  it('shows a loading message until the courses arrive', async () => {
    const courses$ = new Subject<Course[]>();
    await render(courses$);
    expect(text('.dashboard__status')).toBe('Loading courses…');

    courses$.next([{ id: '1', name: 'Java Fundamentals' }]);
    await fixture.whenStable();

    expect(courseNames()).toEqual(['Java Fundamentals']);
  });

  it('given the backend fails, when opened, then shows the error', async () => {
    await render(throwError(() => new HttpErrorResponse({ status: 0 })));

    expect(text('app-error-message')).toContain('Cannot reach the server.');
  });
});
