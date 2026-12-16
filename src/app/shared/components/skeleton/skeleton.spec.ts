import { TestBed } from '@angular/core/testing';
import { Skeleton } from './skeleton';

describe('Skeleton', () => {
  const render = async (inputs: Record<string, unknown>) => {
    await TestBed.configureTestingModule({ imports: [Skeleton] }).compileComponents();
    const fixture = TestBed.createComponent(Skeleton);
    Object.entries(inputs).forEach(([key, value]) => fixture.componentRef.setInput(key, value));
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  };

  it('tells screen readers what is loading and hides the placeholders from them', async () => {
    const el = await render({ label: 'Loading courses…' });
    expect(el.querySelector('[role="status"]')?.textContent).toBe('Loading courses…');
    expect(el.querySelector('.skeleton')?.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelectorAll('.skeleton__item')).toHaveLength(3);
  });

  it('draws the chosen shape and number of rows', async () => {
    const el = await render({ label: 'Loading…', shape: 'text', rows: 2 });
    expect(el.querySelector('.skeleton--text')).not.toBeNull();
    expect(el.querySelectorAll('.skeleton__item')).toHaveLength(2);
    expect(el.querySelector('.skeleton__bone--icon')).toBeNull();
  });
});
