import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { CreateSubmodule } from './create-submodule';
import { SubmoduleService } from '../submodule.service';

describe('CreateSubmodule', () => {
  let fixture: ComponentFixture<CreateSubmodule>;
  let el: HTMLElement;
  let createSubmodule: ReturnType<typeof vi.fn>;
  let router: Router;

  const text = (selector: string) =>
    el.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  const fill = (name: string) => {
    const input = el.querySelector('#submodule-name') as HTMLInputElement;
    input.value = name;
    input.dispatchEvent(new Event('input'));
  };
  const submit = async () => {
    (el.querySelector('button[type="submit"]') as HTMLButtonElement).click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    // A fake service: no HTTP, and each test decides what the "backend" answers.
    createSubmodule = vi.fn().mockReturnValue(of({ id: 's1', name: 'Object-Oriented Programming' }));
    await TestBed.configureTestingModule({
      imports: [CreateSubmodule],
      providers: [provideRouter([]), { provide: SubmoduleService, useValue: { createSubmodule } }],
    }).compileComponents();
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(CreateSubmodule);
    fixture.componentRef.setInput('moduleId', 'm1');
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('given a name, creates the sub-module in this module and goes back to it (SUB-1)', async () => {
    fill('  Object-Oriented Programming ');
    await submit();

    expect(createSubmodule).toHaveBeenCalledWith({
      name: 'Object-Oriented Programming',
      moduleId: 'm1',
    });
    expect(router.navigate).toHaveBeenCalledWith(['/modules', 'm1']);
  });

  it('links Cancel back to the module overview', () => {
    const cancel = Array.from(el.querySelectorAll('a')).find((a) =>
      a.textContent?.includes('Cancel'),
    );
    expect(cancel?.getAttribute('href')).toBe('/modules/m1');
  });

  it('given a blank name, shows an error and saves nothing', async () => {
    fill('   ');
    await submit();

    expect(createSubmodule).not.toHaveBeenCalled();
    expect(text('.invalid-feedback')).toBe('This field is required.');
  });

  it('given the backend rejects the name, shows its message under the field', async () => {
    createSubmodule.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 400,
            error: [{ field: 'name', message: 'must not be blank' }],
          }),
      ),
    );
    fill('Object-Oriented Programming');
    await submit();

    expect(router.navigate).not.toHaveBeenCalled();
    expect(text('.invalid-feedback')).toBe('must not be blank');
  });

  it('given another error, shows it above the buttons and lets the coach try again', async () => {
    createSubmodule.mockReturnValue(
      throwError(
        () => new HttpErrorResponse({ status: 404, error: { detail: 'Module not found' } }),
      ),
    );
    fill('Object-Oriented Programming');
    await submit();

    expect(router.navigate).not.toHaveBeenCalled();
    expect(text('.error-backend')).toContain('Module not found');
    expect((el.querySelector('button[type="submit"]') as HTMLButtonElement).disabled).toBe(false);
  });
});
