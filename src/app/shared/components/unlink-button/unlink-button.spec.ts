import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { UnlinkButton } from './unlink-button';

describe('UnlinkButton', () => {
  const render = async (unlink: () => Observable<unknown>) => {
    await TestBed.configureTestingModule({ imports: [UnlinkButton] }).compileComponents();
    const fixture = TestBed.createComponent(UnlinkButton);
    fixture.componentRef.setInput('name', 'Java Basics');
    fixture.componentRef.setInput('parent', 'course');
    fixture.componentRef.setInput('unlink', unlink);
    const removed = vi.fn();
    fixture.componentInstance.removed.subscribe(removed);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const click = async (selector: string) => {
      el.querySelector<HTMLButtonElement>(selector)!.click();
      await fixture.whenStable();
    };
    return { el, click, removed };
  };

  it('asks for a second click, then removes the child and says so', async () => {
    const unlink = vi.fn(() => of(undefined));
    const { el, click, removed } = await render(unlink);

    expect(el.querySelector('.unlink__start')?.getAttribute('aria-label')).toBe(
      'Remove Java Basics from this course',
    );
    await click('.unlink__start');
    expect(unlink).not.toHaveBeenCalled();
    expect(el.querySelector('.unlink__confirm')?.textContent?.trim()).toBe('Remove from course');

    await click('.unlink__confirm');
    expect(unlink).toHaveBeenCalledTimes(1);
    expect(removed).toHaveBeenCalledTimes(1);
  });

  it('removes nothing when cancelled', async () => {
    const unlink = vi.fn(() => of(undefined));
    const { el, click } = await render(unlink);

    await click('.unlink__start');
    await click('.unlink__cancel');

    expect(unlink).not.toHaveBeenCalled();
    expect(el.querySelector('.unlink__start')).not.toBeNull();
  });

  it('shows the error when removing fails', async () => {
    const { el, click, removed } = await render(() =>
      throwError(() => new HttpErrorResponse({ status: 403, statusText: 'Forbidden' })),
    );

    await click('.unlink__start');
    await click('.unlink__confirm');

    expect(removed).not.toHaveBeenCalled();
    expect(el.textContent).toContain('You do not have permission to do this.');
  });
});
