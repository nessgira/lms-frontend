import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { EditSubmodule } from './edit-submodule';
import { SubmoduleService } from '../submodule.service';
import { Submodule } from '../submodule.model';

describe('EditSubmodule', () => {
  let fixture: ComponentFixture<EditSubmodule>;
  let el: HTMLElement;
  let updateSubmodule: ReturnType<typeof vi.fn>;
  let router: Router;

  const input = () => el.querySelector('#submodule-name') as HTMLInputElement;
  const text = (selector: string) =>
    el.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  const cancelHref = () => el.querySelector('a.btn-outline-secondary')?.getAttribute('href');

  const render = async (
    back?: string,
    submodule$: Observable<Submodule> = of({ id: 's1', name: 'Collections' }),
  ) => {
    updateSubmodule = vi.fn().mockReturnValue(of({ id: 's1', name: 'Generics' }));
    await TestBed.configureTestingModule({
      imports: [EditSubmodule],
      providers: [
        provideRouter([]),
        {
          provide: SubmoduleService,
          useValue: { getSubmodule: () => submodule$, updateSubmodule },
        },
      ],
    }).compileComponents();
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(EditSubmodule);
    fixture.componentRef.setInput('submoduleId', 's1');
    if (back !== undefined) fixture.componentRef.setInput('back', back);
    el = fixture.nativeElement;
    await fixture.whenStable();
  };

  const submitName = async (name: string) => {
    input().value = name;
    input().dispatchEvent(new Event('input'));
    (el.querySelector('button[type="submit"]') as HTMLButtonElement).click();
    await fixture.whenStable();
  };

  it('starts with the current name, saves the new one and goes back to the page it came from', async () => {
    await render('/courses/c1/modules/m1/sub-modules/s1');
    expect(input().value).toBe('Collections');

    await submitName('  Generics ');

    expect(updateSubmodule).toHaveBeenCalledWith('s1', { name: 'Generics' });
    expect(router.navigateByUrl).toHaveBeenCalledWith('/courses/c1/modules/m1/sub-modules/s1');
  });

  it('given no page or one outside the app to go back to, goes back to the submodule', async () => {
    await render('https://evil.test');
    expect(cancelHref()).toBe('/sub-modules/s1');
  });

  it('given an empty name, when submitted, then shows an error and saves nothing', async () => {
    await render();

    await submitName('   ');

    expect(updateSubmodule).not.toHaveBeenCalled();
    expect(text('.invalid-feedback')).toBe('This field is required.');
  });

  it('given the backend rejects the name, shows its message under the field', async () => {
    await render();
    updateSubmodule.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 400,
            error: [{ field: 'name', message: 'must not be blank' }],
          }),
      ),
    );

    await submitName('Generics');

    expect(text('.invalid-feedback')).toBe('must not be blank');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('given the backend fails, shows the error and stays on the page', async () => {
    await render();
    updateSubmodule.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 403 })));

    await submitName('Generics');

    expect(text('.error-backend')).toContain('You do not have permission to do this.');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('given the submodule does not exist, shows the error and no form', async () => {
    await render(
      undefined,
      throwError(
        () => new HttpErrorResponse({ status: 404, error: { detail: 'Submodule not found' } }),
      ),
    );

    expect(text('.error-backend')).toContain('Submodule not found');
    expect(el.querySelector('form')).toBeNull();
  });
});
