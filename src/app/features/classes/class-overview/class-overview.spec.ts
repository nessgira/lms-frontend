import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ClassOverview } from './class-overview';
import { ClassGroupOverview } from '../classes.model';
import { CLASSES_URL } from '../classes.service';
import { KeycloakTestController } from '../../../../testing/keycloak-mock';

describe('ClassOverview', () => {
  const classId = 'class-1';
  const url = `${CLASSES_URL}/${classId}`;
  let fixture: ComponentFixture<ClassOverview>;
  let el: HTMLElement;
  let http: HttpTestingController;

  const overview: ClassGroupOverview = {
    id: classId,
    name: 'JAVA_2026_09',
    coaches: [{ id: 'c1', displayName: 'Ada', email: 'ada@lms.test' }],
    students: [
      { id: 's1', displayName: 'Bob', email: 'bob@lms.test' },
      { id: 's2', displayName: 'Chloé', email: 'chloe@lms.test' },
    ],
  };
  const names = (list: 'coaches' | 'students') =>
    Array.from(el.querySelectorAll(`.member-list--${list} .member-list__name`)).map((e) =>
      e.textContent?.trim(),
    );

  const render = async (roles: string[]) => {
    const kc = new KeycloakTestController();
    kc.loginAs({ roles });
    await TestBed.configureTestingModule({
      imports: [ClassOverview],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([]), kc.providers],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ClassOverview);
    fixture.componentRef.setInput('classId', classId);
    el = fixture.nativeElement;
    fixture.detectChanges();
  };

  beforeEach(() => render(['STUDENT']));

  afterEach(() => {
    http
      .match('/api/class-groups/mine')
      .filter((req) => !req.cancelled)
      .forEach((req) => req.flush([]));
    http.verify();
  });

  it('links to the course of the class', async () => {
    http.expectOne(url).flush(overview);
    http.expectOne('/api/class-groups/mine').flush([{ id: classId, name: 'JAVA', courseId: 'c9' }]);
    await fixture.whenStable();

    const course = el.querySelector('.class-overview__header a.btn');
    expect(course?.textContent?.trim()).toBe('Open course');
    expect(course?.getAttribute('href')).toBe('/courses/c9');
  });

  it('shows the class name, its coaches and its students', async () => {
    expect(el.textContent).toContain('Loading the class…');

    http.expectOne(url).flush(overview);
    await fixture.whenStable();

    expect(el.querySelector('h1')?.textContent).toBe('JAVA_2026_09');
    expect(names('coaches')).toEqual(['Ada']);
    expect(names('students')).toEqual(['Bob', 'Chloé']);
  });

  it('shows students their classmates with their email addresses, without profile links', async () => {
    http.expectOne(url).flush(overview);
    await fixture.whenStable();

    expect(el.querySelectorAll('.member-list--students .member-list__email').length).toBe(2);
    expect(el.querySelector('.member-list__profile')).toBeNull();
    expect(el.textContent).toContain('// students (2)');
  });

  it('lets coaches open the profile of a student and see their progress', async () => {
    TestBed.resetTestingModule();
    await render(['COACH']);
    http.expectOne('/api/courses').flush([]);
    http.expectOne(url).flush(overview);
    http.expectOne(`${url}/progress`).flush([
      { studentId: 's1', displayName: 'Bob', done: 1, total: 4 },
      { studentId: 's2', displayName: 'Chloé', done: 4, total: 4 },
    ]);
    await fixture.whenStable();

    const bars = Array.from(el.querySelectorAll('[role="progressbar"]')).map((bar) => [
      bar.getAttribute('aria-label'),
      bar.getAttribute('aria-valuetext'),
    ]);
    expect(bars).toEqual([
      ['Progress of Bob', '25% completed'],
      ['Progress of Chloé', '100% completed'],
    ]);
    expect(
      Array.from(el.querySelectorAll('.transformation-badge')).map((b) =>
        b.textContent?.replace('Transformation:', '').trim(),
      ),
    ).toEqual(['Charmix', 'Believix']);

    const profile = el.querySelector('.member-list__profile');
    expect(profile?.textContent?.trim()).toBe('Bob');
    expect(profile?.getAttribute('href')).toBe('/users/s1');
  });

  describe('as a coach', () => {
    const flushCoach = async (courseId: string | null) => {
      TestBed.resetTestingModule();
      await render(['COACH']);
      http.expectOne('/api/courses').flush([
        { id: 'k1', name: 'Java' },
        { id: 'k2', name: 'Python' },
      ]);
      http.expectOne(url).flush(overview);
      http.expectOne('/api/class-groups/mine').flush([{ id: classId, name: 'JAVA', courseId }]);
      http.expectOne(`${url}/progress`).flush([
        { studentId: 's1', displayName: 'Bob', done: 1, total: 4 },
        { studentId: 's2', displayName: 'Chloé', done: 4, total: 4 },
      ]);
      await fixture.whenStable();
    };
    const options = () =>
      Array.from(el.querySelectorAll<HTMLOptionElement>('#link-course option')).map((o) =>
        o.textContent?.trim(),
      );

    it('links a course to a class without one and reloads the progress', async () => {
      await flushCoach(null);
      expect(el.querySelector('.course-link__current')?.textContent).toContain(
        'No course linked yet',
      );
      expect(options()).toEqual(['Choose a course…', 'Java', 'Python']);

      const select = el.querySelector<HTMLSelectElement>('#link-course')!;
      select.value = 'k2';
      select.dispatchEvent(new Event('change'));
      fixture.detectChanges();
      el.querySelector<HTMLFormElement>('.course-link')!.dispatchEvent(new Event('submit'));

      const put = http.expectOne(`${url}/course`);
      expect(put.request.method).toBe('PUT');
      expect(put.request.body).toEqual({ courseId: 'k2' });
      put.flush(null);
      await fixture.whenStable();
      http.expectOne(`${url}/progress`).flush([]);
      await fixture.whenStable();

      expect(el.querySelector('.course-link__current')?.textContent).toContain('Python');
      expect(el.querySelector('.course-link__success')?.textContent).toContain('Course linked');
      expect(el.querySelector('.class-overview__header a.btn')?.getAttribute('href')).toBe(
        '/courses/k2',
      );
    });

    it('offers to change the course, without the current one in the list', async () => {
      await flushCoach('k1');
      expect(el.querySelector('.course-link__current')?.textContent).toContain('Java');
      expect(options()).toEqual(['Choose a course…', 'Python']);
      expect(el.querySelector('.course-link button')?.textContent).toContain('Change course');
    });

    it('shows an error when linking fails', async () => {
      await flushCoach(null);
      const select = el.querySelector<HTMLSelectElement>('#link-course')!;
      select.value = 'k1';
      select.dispatchEvent(new Event('change'));
      fixture.detectChanges();
      el.querySelector<HTMLFormElement>('.course-link')!.dispatchEvent(new Event('submit'));
      http.expectOne(`${url}/course`).flush(null, { status: 403, statusText: 'Forbidden' });
      await fixture.whenStable();

      expect(el.textContent).toContain('You do not have permission to do this.');
      expect(el.querySelector('.course-link__success')).toBeNull();
    });

    it('sorts the students by progress, furthest first', async () => {
      await flushCoach('k1');
      expect(names('students')).toEqual(['Bob', 'Chloé']);

      const progressButton = Array.from(
        el.querySelectorAll<HTMLButtonElement>('[aria-label="Sort students"] button'),
      ).find((b) => b.textContent?.trim() === 'Progress')!;
      progressButton.click();
      await fixture.whenStable();

      expect(names('students')).toEqual(['Chloé', 'Bob']);
      expect(progressButton.getAttribute('aria-pressed')).toBe('true');
    });
  });

  it('says so when the class has no students yet', async () => {
    http.expectOne(url).flush({ ...overview, students: [] });
    await fixture.whenStable();

    expect(el.textContent).toContain('No students in this class yet.');
  });

  it('loads the new class when the classId changes', async () => {
    http.expectOne(url).flush(overview);
    await fixture.whenStable();

    fixture.componentRef.setInput('classId', 'class-2');
    fixture.detectChanges();
    http
      .expectOne(`${CLASSES_URL}/class-2`)
      .flush({ ...overview, id: 'class-2', name: 'PYTHON_2027_01' });
    await fixture.whenStable();

    expect(el.querySelector('h1')?.textContent).toBe('PYTHON_2027_01');
  });

  it('links back to my classes', () => {
    http.expectOne(url).flush(overview);
    expect(el.querySelector('.class-overview__back')?.getAttribute('href')).toBe('/my-classes');
  });

  it('shows an error when the user is not a member of the class', async () => {
    http.expectOne(url).flush(null, { status: 403, statusText: 'Forbidden' });
    await fixture.whenStable();

    expect(el.textContent).toContain('You do not have permission to do this.');
  });
});
