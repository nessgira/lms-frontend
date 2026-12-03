import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Home } from './home';
import { provideRouter } from '@angular/router';
import { KeycloakTestController } from '../../../testing/keycloak-mock';

describe('Home', () => {
  let fixture: ComponentFixture<Home>;
  let el: HTMLElement;
  let kc: KeycloakTestController;

  beforeEach(async () => {
    kc = new KeycloakTestController();
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([]), kc.providers],
    }).compileComponents();
    fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    el = fixture.nativeElement;
  });

  it('creates', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows the hero title', () => {
    expect(el.querySelector('h1')?.textContent).toContain('Learning that works for everyone');
  });

  it('renders three feature cards', () => {
    expect(el.querySelectorAll('.features .card').length).toBe(3);
  });

  it('has sections for students and coaches', () => {
    const titles = Array.from(el.querySelectorAll('.role h2')).map((h) => h.textContent);
    expect(titles).toEqual(['For students', 'For coaches']);
  });

  it('links to courses, register and login', () => {
    const links = Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/courses', '/register', '/login']);
  });

  it('hides the register and login links when already logged in', async () => {
    kc.loginAs();
    await fixture.whenStable();
    const links = Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/courses']);
  });
});
