import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { CreateCourse } from './create-course';
import { CourseService } from '../course.service';

describe('CreateCourse', () => {
  let fixture: ComponentFixture<CreateCourse>;
  let el: HTMLElement;
  let createCourse: ReturnType<typeof vi.fn>;
  let router: Router;

  const input = () => el.querySelector('#course-name') as HTMLInputElement;
  const text = (selector: string) =>
    el.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();

  const submitName = async (name: string) => {
    input().value = name;
    input().dispatchEvent(new Event('input'));
    (el.querySelector('button[type="submit"]') as HTMLButtonElement).click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    createCourse = vi.fn().mockReturnValue(of({ id: '1', name: 'Java Fundamentals' }));
    await TestBed.configureTestingModule({
      imports: [CreateCourse],
      providers: [provideRouter([]), { provide: CourseService, useValue: { createCourse } }],
    }).compileComponents();
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(CreateCourse);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('given a name, when submitted, then saves the course and goes back to the dashboard', async () => {
    await submitName('  Java Fundamentals ');

    expect(createCourse).toHaveBeenCalledWith({ name: 'Java Fundamentals' });
    expect(router.navigateByUrl).toHaveBeenCalledWith('/dashboard', {
      state: { success: expect.stringMatching(/^Course ".*" created\.$/) },
    });
  });

  it('given a blank name, when submitted, then shows an error and saves nothing', async () => {
    await submitName('   ');

    expect(createCourse).not.toHaveBeenCalled();
    expect(text('.invalid-feedback')).toBe('This field is required.');
  });

  it('given the backend rejects the name, when submitted, then shows its message under the field', async () => {
    createCourse.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 400,
            error: [{ field: 'name', message: 'must not be blank' }],
          }),
      ),
    );

    await submitName('Java Fundamentals');

    expect(text('.invalid-feedback')).toBe('must not be blank');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('given the backend fails, when submitted, then shows the error and stays on the page', async () => {
    createCourse.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 403 })));

    await submitName('Java Fundamentals');

    expect(text('.error-backend')).toContain('You do not have permission to do this.');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
    expect((el.querySelector('button[type="submit"]') as HTMLButtonElement).disabled).toBe(false);
  });

  it('has a cancel link back to the dashboard', () => {
    expect(el.querySelector('a.btn-outline-secondary')?.getAttribute('href')).toBe('/dashboard');
  });
});
