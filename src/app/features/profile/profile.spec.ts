import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Profile } from './profile';
import { KeycloakTestController } from '../../../testing/keycloak-mock';

describe('Profile', () => {
  let fixture: ComponentFixture<Profile>;
  let el: HTMLElement;
  let kc: KeycloakTestController;

  const text = (selector: string) =>
    el.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  const details = () =>
    Array.from(el.querySelectorAll('.profile__details dt, .profile__details dd')).map((e) =>
      e.textContent?.trim(),
    );

  beforeEach(async () => {
    kc = new KeycloakTestController();
    kc.loginAs({ name: 'Jane Doe', clientRoles: ['STUDENT'] });
    await TestBed.configureTestingModule({
      imports: [Profile],
      providers: [kc.providers],
    }).compileComponents();
    fixture = TestBed.createComponent(Profile);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('shows who is logged in', () => {
    expect(text('.profile__status')).toBe('Logged in as student Jane Doe');
    expect(details()).toEqual(['Name', 'Jane Doe', 'Email', 'jane@example.com', 'Role', 'student']);
  });

  it('hides the email when the token has none', async () => {
    kc.loginAs({ name: 'Carl Coach', clientRoles: ['COACH'], extra: { email: undefined } });
    await fixture.whenStable();
    expect(details()).toEqual(['Name', 'Carl Coach', 'Role', 'coach']);
  });

  it('logs out', () => {
    (el.querySelector('button') as HTMLButtonElement).click();
    expect(kc.keycloak.logout).toHaveBeenCalled();
  });
});
