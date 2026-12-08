import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { CreateClass } from './create-class';
import { ClassesService } from '../classes.service';

describe('CreateClass', () => {
  let fixture: ComponentFixture<CreateClass>;
  let el: HTMLElement;
  let createClass: ReturnType<typeof vi.fn>;
  let router: Router;

  const input = () => el.querySelector('#class-name') as HTMLInputElement;
  const submitButton = () => el.querySelector('button[type="submit"]') as HTMLButtonElement;
  const text = (selector: string) =>
    el.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();

  const submitName = async (name: string) => {
    input().value = name;
    input().dispatchEvent(new Event('input'));
    submitButton().click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    createClass = vi.fn().mockReturnValue(of({ id: '1', name: 'JAVA_2026_11' }));
    await TestBed.configureTestingModule({
      imports: [CreateClass],
      providers: [provideRouter([]), { provide: ClassesService, useValue: { createClass } }],
    }).compileComponents();
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(CreateClass);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('given a valid name, when submitted, then saves the class and goes back to the dashboard', async () => {
    await submitName('JAVA_2026_11');

    expect(createClass).toHaveBeenCalledWith({ name: 'JAVA_2026_11' });
    expect(router.navigateByUrl).toHaveBeenCalledWith('/dashboard');
  });

  it('given an empty name, when submitted, then shows "required" and saves nothing', async () => {
    await submitName('');

    expect(createClass).not.toHaveBeenCalled();
    expect(text('.invalid-feedback')).toBe('This field is required.');
  });

  it.each([
    ['java_2026_11', 'lowercase topic'],
    ['JAVA 2026 11', 'spaces instead of underscores'],
    ['JAVA_26_11', 'year with 2 digits'],
    ['JAVA_2026_13', 'month 13'],
    ['JAVA_2026_00', 'month 00'],
    ['JAVA_2026_1', 'month with 1 digit'],
    ['_2026_11', 'no topic'],
  ])('given "%s" (%s), when submitted, then shows a format error and saves nothing', async (name) => {
    await submitName(name);

    expect(createClass).not.toHaveBeenCalled();
    expect(text('.invalid-feedback')).toBe('The format is not valid.');
  });

  it('given the backend rejects the name, when submitted, then shows its message under the field', async () => {
    createClass.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 400,
            error: [{ field: 'name', message: 'Name must follow the format <TOPIC>_YYYY_MM' }],
          }),
      ),
    );

    await submitName('JAVA_2026_11');

    expect(text('.invalid-feedback')).toBe('Name must follow the format <TOPIC>_YYYY_MM');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('given the name already exists, when submitted, then shows the conflict under the field', async () => {
    createClass.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 409,
            error: { field: null, message: 'A class-group with name JAVA_2026_11 already exists.' },
          }),
      ),
    );

    await submitName('JAVA_2026_11');

    expect(text('.invalid-feedback')).toBe('A class-group with name JAVA_2026_11 already exists.');
    expect(el.querySelector('.error-backend')).toBeNull();
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('given the user is not a coach, when submitted, then shows the error and stays on the page', async () => {
    createClass.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 403 })));

    await submitName('JAVA_2026_11');

    expect(text('.error-backend')).toContain('You do not have permission to do this.');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
    expect(submitButton().disabled).toBe(false);
  });

  it('has a cancel link back to the dashboard', () => {
    expect(el.querySelector('a.btn-outline-secondary')?.getAttribute('href')).toBe('/dashboard');
  });
});
