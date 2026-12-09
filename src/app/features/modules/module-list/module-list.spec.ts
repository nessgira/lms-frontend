import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ModuleList } from './module-list';
import { MODULES_URL, modulesUrl } from '../module.service';
import { COURSES_URL } from '../../courses/course.service';

describe('ModuleList', () => {
  let fixture: ComponentFixture<ModuleList>;
  let el: HTMLElement;
  let http: HttpTestingController;

  const names = () =>
    Array.from(el.querySelectorAll('.overview-page__item')).map((e) => e.textContent?.trim());
  const select = () => el.querySelector('select') as HTMLSelectElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModuleList],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ModuleList);
    el = fixture.nativeElement;
    await fixture.whenStable();

    http.expectOne(COURSES_URL).flush([{ id: 'c1', name: 'Java Backend' }]);
    http.expectOne(MODULES_URL).flush([
      { id: 'm1', name: 'Java Fundamentals' },
      { id: 'm2', name: 'Spring Boot' },
    ]);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('lists all modules', () => {
    expect(names()).toEqual(['Java Fundamentals', 'Spring Boot']);
  });

  it('filters on the name', async () => {
    const input = el.querySelector('input[type="search"]') as HTMLInputElement;
    input.value = 'spring';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(names()).toEqual(['Spring Boot']);
  });

  it('filters on a course by asking the backend for the modules of that course', async () => {
    expect(Array.from(select().options).map((o) => o.text)).toEqual([
      'All courses',
      'Java Backend',
    ]);

    select().value = 'c1';
    select().dispatchEvent(new Event('change'));
    await fixture.whenStable();
    http.expectOne(modulesUrl('c1')).flush([{ id: 'm2', name: 'Spring Boot' }]);
    await fixture.whenStable();

    expect(names()).toEqual(['Spring Boot']);
  });

  it('says so when no module matches the filter', async () => {
    select().value = 'c1';
    select().dispatchEvent(new Event('change'));
    await fixture.whenStable();
    http.expectOne(modulesUrl('c1')).flush([]);
    await fixture.whenStable();

    expect(el.textContent).toContain('No modules match this filter.');
  });
});
