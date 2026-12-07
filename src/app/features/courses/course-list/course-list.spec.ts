import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { CourseList } from './course-list';
import { CourseService } from '../course.service';
import { Course } from '../course.model';
import { KeycloakTestController } from '../../../../testing/keycloak-mock';

describe('CourseList', () => {
  let fixture: ComponentFixture<CourseList>;
  let el: HTMLElement;

  const courses: Course[] = [
    { id: '1', name: 'Angular Basics' },
    { id: '2', name: 'Java Fundamentals' },
  ];
  const names = () =>
    Array.from(el.querySelectorAll('.overview-page__item')).map((e) => e.textContent?.trim());
  const filter = async (value: string) => {
    const input = el.querySelector('input[type="search"]') as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };

  const render = async (courses$: Observable<Course[]>, roles = ['COACH']) => {
    const kc = new KeycloakTestController();
    kc.loginAs({ clientRoles: roles });
    await TestBed.configureTestingModule({
      imports: [CourseList],
      providers: [
        provideRouter([]),
        kc.providers,
        { provide: CourseService, useValue: { getCourses: () => courses$ } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(CourseList);
    el = fixture.nativeElement;
    await fixture.whenStable();
  };

  it('lists all courses, each linked to its modules', async () => {
    await render(of(courses));

    expect(names()).toEqual(['Angular Basics', 'Java Fundamentals']);
    expect(el.querySelector('.overview-page__item')?.getAttribute('href')).toBe('/courses/1');
  });

  it('filters on the name, ignoring case', async () => {
    await render(of(courses));

    await filter('JAVA');
    expect(names()).toEqual(['Java Fundamentals']);

    await filter('python');
    expect(names()).toEqual([]);
    expect(el.textContent).toContain('No courses match this filter.');
  });

  it('shows the create button to coaches only', async () => {
    await render(of(courses), ['STUDENT']);

    expect(el.querySelector('a[href="/courses/new"]')).toBeNull();
  });

  it('shows the backend error', async () => {
    await render(throwError(() => new HttpErrorResponse({ status: 0 })));

    expect(el.querySelector('.error-backend')?.textContent).toContain('Cannot reach the server.');
  });
});
