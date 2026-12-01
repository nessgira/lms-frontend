import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { STORAGE_KEY, ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-bs-theme');
    TestBed.resetTestingModule();
  });

  const create = () => TestBed.inject(ThemeService);

  it('uses the saved theme from localStorage', () => {
    localStorage.setItem(STORAGE_KEY, 'dark');
    expect(create().theme()).toBe('dark');
  });

  it('falls back to the system preference', () => {
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }));
    expect(create().theme()).toBe('dark');
    vi.unstubAllGlobals();
  });

  it('defaults to light when matchMedia is missing', () => {
    expect(create().theme()).toBe('light');
  });

  it('toggles, saves and applies the theme', () => {
    const service = create();
    service.toggle();
    TestBed.tick();
    expect(service.theme()).toBe('dark');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');
    expect(document.documentElement.getAttribute('data-bs-theme')).toBe('dark');
  });
});
