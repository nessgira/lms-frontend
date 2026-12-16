import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Footer } from './footer';

describe('Footer', () => {
  let component: Footer;
  let fixture: ComponentFixture<Footer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Footer],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Footer);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('links to the privacy, accessibility and help pages', () => {
    const links = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.app-footer__links a'),
    ).map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/privacy', '/accessibility', '/help']);
  });
});
