import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { EditCourse } from './edit-course';
import { CourseService } from '../course.service';
import { Course } from '../course.model';

describe('EditCourse', () => {
  let fixture: ComponentFixture<EditCourse>;
  let el: HTMLElement;
  let updateCourse: ReturnType<typeof vi.fn>;
  let router: Router;

  const input = () => el.querySelector('#course-name') as HTMLInputElement;
  const text = (selector: string) =>
    el.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();

  const render = async (
    course$: Observable<Course> = of({ id: '1', name: 'Java Fundamentals' }),
  ) => {
    updateCourse = vi.fn().mockReturnValue(of({ id: '1', name: 'Java Advanced' }));
    await TestBed.configureTestingModule({
      imports: [EditCourse],
      providers: [
        provideRouter([]),
        { provide: CourseService, useValue: { getCourse: () => course$, updateCourse } },
      ],
    }).compileComponents();
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(EditCourse);
    fixture.componentRef.setInput('courseId', '1');
    el = fixture.nativeElement;
    await fixture.whenStable();
  };

  const submitName = async (name: string) => {
    input().value = name;
    input().dispatchEvent(new Event('input'));
    (el.querySelector('button[type="submit"]') as HTMLButtonElement).click();
    await fixture.whenStable();
  };

  it('starts with the current name of the course', async () => {
    await render();

    expect(input().value).toBe('Java Fundamentals');
  });

  it('given a new name, when submitted, then saves it and goes back to the course', async () => {
    await render();

    await submitName('  Java Advanced ');

    expect(updateCourse).toHaveBeenCalledWith('1', { name: 'Java Advanced' });
    expect(router.navigate).toHaveBeenCalledWith(['/courses', '1']);
  });

  it('given an empty name, when submitted, then shows an error and saves nothing', async () => {
    await render();

    await submitName('   ');

    expect(updateCourse).not.toHaveBeenCalled();
    expect(text('.invalid-feedback')).toBe('This field is required.');
  });

  it('given the backend rejects the name, when submitted, then shows its message under the field', async () => {
    await render();
    updateCourse.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 400,
            error: [{ field: 'name', message: 'must not be blank' }],
          }),
      ),
    );

    await submitName('Java Advanced');

    expect(text('.invalid-feedback')).toBe('must not be blank');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('given the backend fails, when submitted, then shows the error and stays on the page', async () => {
    await render();
    updateCourse.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 403 })));

    await submitName('Java Advanced');

    expect(text('.error-backend')).toContain('You do not have permission to do this.');
    expect(router.navigate).not.toHaveBeenCalled();
    expect((el.querySelector('button[type="submit"]') as HTMLButtonElement).disabled).toBe(false);
  });

  it('given the course does not exist, when opened, then shows the error and no form', async () => {
    await render(
      throwError(
        () => new HttpErrorResponse({ status: 404, error: { detail: 'Course not found' } }),
      ),
    );

    expect(text('.error-backend')).toContain('Course not found');
    expect(el.querySelector('form')).toBeNull();
  });

  it('has a cancel link back to the course', async () => {
    await render();

    expect(el.querySelector('a.btn-outline-secondary')?.getAttribute('href')).toBe('/courses/1');
  });
});
