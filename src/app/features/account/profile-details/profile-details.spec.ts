import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProfileDetails } from './profile-details';

describe('ProfileDetails', () => {
  let fixture: ComponentFixture<ProfileDetails>;
  let el: HTMLElement;

  // Every dt and dd in page order: ['Name', 'Jane Doe', 'Role', 'student', ...]
  const details = () =>
    Array.from(el.querySelectorAll('dt, dd')).map((e) => e.textContent?.trim());

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileDetails],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileDetails);
    el = fixture.nativeElement;
    fixture.componentRef.setInput('displayName', 'Jane Doe');
    fixture.componentRef.setInput('role', 'student');
    await fixture.whenStable();
  });

  it('shows name and role, and no email row when there is no email', () => {
    expect(details()).toEqual(['Name', 'Jane Doe', 'Role', 'student']);
  });

  it('shows the email when there is one', async () => {
    fixture.componentRef.setInput('email', 'jane@example.com');
    await fixture.whenStable();

    expect(details()).toEqual(['Name', 'Jane Doe', 'Email', 'jane@example.com', 'Role', 'student']);
  });
});
