import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Header } from './header';
import { ThemeService } from '../../services/theme.service';

@Component({ template: '' })
class DummyPage {}

describe('HeaderComponent', () => {
  let fixture: ComponentFixture<Header>;
  let component: Header;
  let el: HTMLElement;
  let router: Router;
  let theme: ThemeService;

  const query = <T extends Element = HTMLElement>(selector: string) =>
    el.querySelector(selector) as T;

  const themeButton = () => el.querySelectorAll<HTMLButtonElement>('.actions .btn-icon')[0];

  const press = (init: KeyboardEventInit) =>
    document.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, ...init }));

  beforeEach(async () => {
    localStorage.clear();
    localStorage.setItem('lms-theme', 'light');

    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [
        provideRouter([
          { path: 'courses', component: DummyPage },
          { path: 'old', redirectTo: 'courses' },
        ]),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    theme = TestBed.inject(ThemeService);
    fixture = TestBed.createComponent(Header);
    component = fixture.componentInstance;
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  afterEach(() => localStorage.clear());

  it('creates', () => {
    expect(component).toBeTruthy();
  });

  describe('terminal path', () => {
    it('shows only ~/lms on the root url', () => {
      expect(query('.term-path__root').textContent).toBe('~/lms');
      expect(query('.term-path__current').textContent?.trim()).toBe('');
    });

    it('shows the current route after navigation', async () => {
      await router.navigateByUrl('/courses');
      await fixture.whenStable();
      expect(query('.term-path__current').textContent?.trim()).toBe('/courses');
    });

    it('strips query params and fragments', async () => {
      await router.navigateByUrl('/courses?page=2#top');
      await fixture.whenStable();
      expect(query('.term-path__current').textContent?.trim()).toBe('/courses');
    });

    it('uses the url after redirects', async () => {
      await router.navigateByUrl('/old');
      await fixture.whenStable();
      expect(query('.term-path__current').textContent?.trim()).toBe('/courses');
    });
  });

  describe('menu button', () => {
    it('emits menuToggle when clicked', () => {
      const spy = vi.fn();
      component.menuToggle.subscribe(spy);
      query<HTMLButtonElement>('button[aria-controls="app-sidebar"]').click();
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('reflects the navOpen input in aria-expanded', async () => {
      const button = () => query('button[aria-controls="app-sidebar"]');
      expect(button().getAttribute('aria-expanded')).toBe('false');
      fixture.componentRef.setInput('navOpen', true);
      await fixture.whenStable();
      expect(button().getAttribute('aria-expanded')).toBe('true');
    });
  });

  describe('theme toggle', () => {
    it('shows the moon icon and "dark mode" label in light mode', () => {
      expect(themeButton().getAttribute('aria-label')).toBe('Switch to dark mode');
      expect(themeButton().getAttribute('title')).toBe('Dark mode');
      expect(themeButton().querySelector('i')!.classList).toContain('bi-moon-stars');
    });

    it('switches to dark mode when clicked', async () => {
      themeButton().click();
      await fixture.whenStable();
      expect(theme.theme()).toBe('dark');
      expect(document.documentElement.getAttribute('data-bs-theme')).toBe('dark');
      expect(localStorage.getItem('lms-theme')).toBe('dark');
      expect(themeButton().getAttribute('aria-label')).toBe('Switch to light mode');
      expect(themeButton().getAttribute('title')).toBe('Light mode');
      expect(themeButton().querySelector('i')!.classList).toContain('bi-sun');
    });

    it('switches back to light mode on a second click', async () => {
      themeButton().click();
      await fixture.whenStable();
      themeButton().click();
      await fixture.whenStable();
      expect(theme.theme()).toBe('light');
      expect(localStorage.getItem('lms-theme')).toBe('light');
    });
  });

  describe('Ctrl/Cmd + K shortcut', () => {
    const input = () => query<HTMLInputElement>('.search__input');

    it('focuses the search field with Ctrl+K', () => {
      press({ key: 'k', ctrlKey: true });
      expect(document.activeElement).toBe(input());
    });

    it('focuses the search field with Cmd+K (upper case K)', () => {
      press({ key: 'K', metaKey: true });
      expect(document.activeElement).toBe(input());
    });

    it('ignores K without a modifier', () => {
      press({ key: 'k' });
      expect(document.activeElement).not.toBe(input());
    });

    it('ignores other keys with Ctrl', () => {
      press({ key: 'j', ctrlKey: true });
      expect(document.activeElement).not.toBe(input());
    });

    it('prevents the browser default for the shortcut', () => {
      const event = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, cancelable: true });
      document.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
    });
  });

  it('does not reload the page when the search form is submitted', () => {
    const event = new Event('submit', { cancelable: true });
    query('form.search').dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });
});
