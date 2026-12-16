import { TestBed } from '@angular/core/testing';
import { TransformationBadge, transformationFor } from './transformation-badge';

describe('transformationFor', () => {
  it.each([
    [0, 4, 'Winx'],
    [1, 5, 'Winx'],
    [1, 4, 'Charmix'],
    [2, 4, 'Enchantix'],
    [9, 10, 'Enchantix'],
    [4, 4, 'Believix'],
  ])('gives %i of %i done the %s transformation', (done, total, name) => {
    expect(transformationFor(done, total)?.name).toBe(name);
  });

  it('gives no transformation when the course has no codelabs yet', () => {
    expect(transformationFor(0, 0)).toBeNull();
  });
});

describe('TransformationBadge', () => {
  const render = async (done: number, total: number) => {
    await TestBed.configureTestingModule({ imports: [TransformationBadge] }).compileComponents();
    const fixture = TestBed.createComponent(TransformationBadge);
    fixture.componentRef.setInput('done', done);
    fixture.componentRef.setInput('total', total);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  };

  it('shows the name of the transformation, also for screen readers', async () => {
    const el = await render(2, 4);
    expect(el.textContent?.replace(/\s+/g, ' ').trim()).toBe('Transformation: Enchantix');
    expect(el.querySelector('.transformation-badge--enchantix')).not.toBeNull();
  });

  it('shows nothing when there is nothing to complete', async () => {
    const el = await render(0, 0);
    expect(el.querySelector('.transformation-badge')).toBeNull();
  });
});
