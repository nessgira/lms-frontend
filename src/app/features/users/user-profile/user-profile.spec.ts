import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { UserProfile } from './user-profile';
import { userUrl } from '../user.service';

describe('UserProfile', () => {
  const render = async () => {
    TestBed.configureTestingModule({
      imports: [UserProfile],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(UserProfile);
    fixture.componentRef.setInput('userId', 'u1');
    await fixture.whenStable();
    return { http, fixture, el: fixture.nativeElement as HTMLElement };
  };

  it('shows the name, email and role of the user', async () => {
    const { http, fixture, el } = await render();
    expect(el.textContent).toContain('Loading the profile…');

    http
      .expectOne(userUrl('u1'))
      .flush({ id: 'u1', displayName: 'Jane Doe', email: 'jane@example.com', role: 'STUDENT' });
    await fixture.whenStable();

    expect(el.querySelector('h1')?.textContent).toBe('Jane Doe');
    expect(el.querySelector('a')?.getAttribute('href')).toBe('mailto:jane@example.com');
    expect(el.querySelector('dd.text-capitalize')?.textContent).toBe('student');
  });

  it('shows the backend error when the user cannot be read', async () => {
    const { http, fixture, el } = await render();
    http
      .expectOne(userUrl('u1'))
      .flush([{ field: null, message: 'User not found' }], {
        status: 404,
        statusText: 'Not Found',
      });
    await fixture.whenStable();

    expect(el.querySelector('.error-backend')?.textContent).toContain('User not found');
  });
});
