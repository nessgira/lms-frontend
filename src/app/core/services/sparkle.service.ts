import { computed, effect, Injectable, signal } from '@angular/core';

export const SPARKLES_STORAGE_KEY = 'lms-sparkles';

const matches = (query: string) => window.matchMedia?.(query).matches ?? false;

/**
 * The optional sparkle trail behind the mouse. Off by default; the user turns it on in the header
 * and the choice is kept in the browser. It never runs when the device asks for reduced motion,
 * or without a mouse (touch screens).
 */
@Injectable({ providedIn: 'root' })
export class SparkleService {
  /** The user's choice. */
  readonly enabled = signal(localStorage.getItem(SPARKLES_STORAGE_KEY) === 'on');

  /** False when the device asks for less motion or has no mouse: the toggle is then not offered. */
  readonly supported = !matches('(prefers-reduced-motion: reduce)') && matches('(pointer: fine)');

  /** Whether the trail is drawn now. */
  readonly active = computed(() => this.supported && this.enabled());

  constructor() {
    effect(() => localStorage.setItem(SPARKLES_STORAGE_KEY, this.enabled() ? 'on' : 'off'));
  }

  toggle(): void {
    this.enabled.update((on) => !on);
  }
}
