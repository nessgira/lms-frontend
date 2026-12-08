import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { OverviewItem, OverviewRow } from './overview-row';
import { LOADING, LoadState } from '../../data/load-state';

describe('OverviewRow', () => {
  let fixture: ComponentFixture<OverviewRow>;
  let el: HTMLElement;

  const text = (selector: string) =>
    el.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  const cards = () =>
    Array.from(el.querySelectorAll('.overview-row__item')).map((e) => e.textContent?.trim());
  const loaded = (data: OverviewItem[]): LoadState<OverviewItem[]> => ({
    loading: false,
    data,
    error: null,
  });
  const items = (n: number): OverviewItem[] =>
    Array.from({ length: n }, (_, i) => ({ id: `${i}`, name: `Item ${i}`, link: `/items/${i}` }));

  const render = async (inputs: Record<string, unknown>) => {
    TestBed.configureTestingModule({ imports: [OverviewRow], providers: [provideRouter([])] });
    fixture = TestBed.createComponent(OverviewRow);
    fixture.componentRef.setInput('title', 'courses');
    fixture.componentRef.setInput('icon', 'bi-journal-code');
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    el = fixture.nativeElement;
    await fixture.whenStable();
  };

  it('shows at most 4 items and a "see all" card with the total', async () => {
    await render({ state: loaded(items(6)), seeAllLink: '/courses' });

    expect(cards()).toEqual(['Item 0', 'Item 1', 'Item 2', 'Item 3', 'See all (6)']);
    const seeAll = el.querySelector('.overview-row__see-all') as HTMLAnchorElement;
    expect(seeAll.getAttribute('href')).toBe('/courses');
    expect(el.querySelector('.overview-row__item')?.getAttribute('href')).toBe('/items/0');
  });

  it('shows an item without a link as a plain card', async () => {
    await render({ state: loaded([{ id: '1', name: 'Java Fundamentals' }]) });

    expect(el.querySelector('a.overview-row__item')).toBeNull();
    expect(cards()).toEqual(['Java Fundamentals']);
  });

  it('says so when there are no items', async () => {
    await render({ state: loaded([]) });

    expect(text('.overview-row__status')).toBe('There are no courses yet.');
  });

  it('shows a loading message', async () => {
    await render({ state: LOADING });

    expect(text('.overview-row__status')).toBe('Loading courses…');
  });

  it('shows the backend error', async () => {
    await render({
      state: { loading: false, data: null, error: new HttpErrorResponse({ status: 403 }) },
    });

    expect(text('.error-backend')).toContain('You do not have permission to do this.');
  });

  it('without a state, says the feature is not available yet', async () => {
    await render({ unavailableText: 'Classes are coming soon.' });

    expect(text('.overview-row__unavailable')).toBe('Classes are coming soon.');
    expect(cards()).toEqual([]);
  });
});
