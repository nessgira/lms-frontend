import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { EditProfile } from './edit-profile';
import { CurrentUserService } from '../../../core/user/current-user.service';
import { KeycloakTestController } from '../../../../testing/keycloak-mock';

describe('EditProfile', () => {
  let fixture: ComponentFixture<EditProfile>;
  let el: HTMLElement;
  let kc: KeycloakTestController;
  let updateProfile: ReturnType<typeof vi.fn>;
  let router: Router;

  const input = (id: string) => el.querySelector(`#${id}`) as HTMLInputElement;
  const type = (id: string, value: string) => {
    input(id).value = value;
    input(id).dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const save = async () => {
    (el.querySelector('button[type="submit"]') as HTMLButtonElement).click();
    await fixture.whenStable();
  };
  const errors = () =>
    Array.from(el.querySelectorAll('.invalid-feedback')).map((e) =>
      e.textContent?.replace(/\s+/g, ' ').trim(),
    );
  const backendError = (status: number, error: unknown) =>
    throwError(() => new HttpErrorResponse({ status, error }));

  beforeEach(async () => {
    kc = new KeycloakTestController();
    kc.loginAs({ displayName: 'Jane Doe' }); // email: jane@example.com
    updateProfile = vi.fn().mockReturnValue(of({}));
    await TestBed.configureTestingModule({
      imports: [EditProfile],
      providers: [
        kc.providers,
        provideRouter([]),
        { provide: CurrentUserService, useValue: { updateProfile } },
      ],
    }).compileComponents();
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(EditProfile);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('is filled in with the current name and email', () => {
    expect(input('display-name').value).toBe('Jane Doe');
    expect(input('email').value).toBe('jane@example.com');
  });

  it('given a new name and email, when saved, then saves them, refreshes the token and goes back to the profile', async () => {
    type('display-name', '  Jane D. ');
    type('email', 'jane.doe@example.com');
    await save();

    expect(updateProfile).toHaveBeenCalledWith({
      displayName: 'Jane D.',
      email: 'jane.doe@example.com',
    });
    expect(kc.keycloak.updateToken).toHaveBeenCalledWith(-1);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/profile');
  });

  it('given a blank display name or a bad email, when saved, then shows the errors', async () => {
    type('display-name', '   ');
    type('email', 'not-an-email');
    await save();

    expect(updateProfile).not.toHaveBeenCalled();
    expect(errors()).toEqual(['Display name is required.', 'Please enter a valid email address.']);
  });

  it('given an email that already exists, when saved, then shows the message under the email', async () => {
    updateProfile.mockReturnValue(
      backendError(409, [{ field: 'email', message: 'email already exists' }]),
    );
    type('email', 'carl@example.com');
    await save();

    expect(errors()).toEqual(['email already exists']);
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('given the backend fails, when saved, then shows the error and stays on the page', async () => {
    updateProfile.mockReturnValue(backendError(500, null));
    await save();

    expect(el.querySelector('.error-backend')?.textContent).toContain('Something went wrong');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
    expect((el.querySelector('button[type="submit"]') as HTMLButtonElement).disabled).toBe(false);
  });

  it('opens the Keycloak page to change the password', () => {
    (el.querySelector('.edit-profile__password button') as HTMLButtonElement).click();

    expect(kc.keycloak.login).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'UPDATE_PASSWORD' }),
    );
    expect(updateProfile).not.toHaveBeenCalled();
  });

  it('has a cancel link back to the profile', () => {
    expect(el.querySelector('a.btn-outline-secondary')?.getAttribute('href')).toBe('/profile');
  });
});
