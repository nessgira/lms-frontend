import { TestBed } from '@angular/core/testing';
import { SPARKLES_STORAGE_KEY, SparkleService } from './sparkle.service';

describe('SparkleService', () => {
  const media = (reducedMotion: boolean, finePointer: boolean) =>
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('reduced-motion') ? reducedMotion : finePointer,
    }));

  beforeEach(() => localStorage.clear());
  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('is off by default, and remembers when the user turns it on', () => {
    media(false, true);
    const service = TestBed.inject(SparkleService);
    expect(service.supported).toBe(true);
    expect(service.active()).toBe(false);

    service.toggle();
    TestBed.tick();
    expect(service.active()).toBe(true);
    expect(localStorage.getItem(SPARKLES_STORAGE_KEY)).toBe('on');
  });

  it('never runs when the device asks for reduced motion, even when turned on', () => {
    media(true, true);
    localStorage.setItem(SPARKLES_STORAGE_KEY, 'on');
    const service = TestBed.inject(SparkleService);
    expect(service.supported).toBe(false);
    expect(service.active()).toBe(false);
  });

  it('never runs without a mouse', () => {
    media(false, false);
    localStorage.setItem(SPARKLES_STORAGE_KEY, 'on');
    expect(TestBed.inject(SparkleService).active()).toBe(false);
  });
});
