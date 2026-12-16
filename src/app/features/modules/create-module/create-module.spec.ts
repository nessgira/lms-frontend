import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { CreateModule } from './create-module';
import { ModuleService } from '../module.service';
import { CourseService } from '../../courses/course.service';

describe('CreateModule', () => {
  let fixture: ComponentFixture<CreateModule>;
  let el: HTMLElement;
  let createModule: ReturnType<typeof vi.fn>;
  let router: Router;

  const text = (selector: string) =>
    el.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  const fill = (name: string, courseId = '') => {
    const input = el.querySelector('#module-name') as HTMLInputElement;
    input.value = name;
    input.dispatchEvent(new Event('input'));
    const select = el.querySelector('#module-course') as HTMLSelectElement;
    select.value = courseId;
    select.dispatchEvent(new Event('change'));
  };
  const submit = async () => {
    (el.querySelector('button[type="submit"]') as HTMLButtonElement).click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    createModule = vi.fn().mockReturnValue(of({ id: 'm1', name: 'Java Fundamentals' }));
    await TestBed.configureTestingModule({
      imports: [CreateModule],
      providers: [
        provideRouter([]),
        { provide: ModuleService, useValue: { createModule } },
        {
          provide: CourseService,
          useValue: { getCourses: () => of([{ id: 'c1', name: 'Java Backend' }]) },
        },
      ],
    }).compileComponents();
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(CreateModule);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('offers every course, and no course, as the course to link to', () => {
    const options = Array.from(el.querySelectorAll('#module-course option')).map((o) =>
      o.textContent?.trim(),
    );
    expect(options).toEqual(['No course yet – link it later', 'Java Backend']);
  });

  it('picks the course from the link it was opened with', async () => {
    fixture = TestBed.createComponent(CreateModule);
    fixture.componentRef.setInput('courseId', 'c1');
    el = fixture.nativeElement;
    await fixture.whenStable();

    expect((el.querySelector('#module-course') as HTMLSelectElement).value).toBe('c1');
  });

  it('given only a name, creates a module without a course', async () => {
    fill('  Java Fundamentals ');
    await submit();

    expect(createModule).toHaveBeenCalledWith({ name: 'Java Fundamentals', courseId: null });
    expect(router.navigateByUrl).toHaveBeenCalledWith('/dashboard', {
      state: { success: expect.stringMatching(/^Module ".*" created\.$/) },
    });
  });

  it('given a course, creates the module linked to that course', async () => {
    fill('Java Fundamentals', 'c1');
    await submit();

    expect(createModule).toHaveBeenCalledWith({ name: 'Java Fundamentals', courseId: 'c1' });
  });

  it('given a blank name, shows an error and saves nothing', async () => {
    fill('   ');
    await submit();

    expect(createModule).not.toHaveBeenCalled();
    expect(text('.invalid-feedback')).toBe('This field is required.');
  });

  it('given the backend rejects the name, shows its message under the field', async () => {
    createModule.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 400,
            error: [{ field: 'name', message: 'must not be blank' }],
          }),
      ),
    );
    fill('Java Fundamentals');
    await submit();

    expect(text('.invalid-feedback')).toBe('must not be blank');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('given the course does not exist anymore, shows the backend error', async () => {
    createModule.mockReturnValue(
      throwError(
        () => new HttpErrorResponse({ status: 404, error: { detail: 'Course not found' } }),
      ),
    );
    fill('Java Fundamentals', 'c1');
    await submit();

    expect(text('.error-backend')).toContain('Course not found');
  });
});
