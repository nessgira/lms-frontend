import { Component, DestroyRef, effect, ElementRef, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { SparkleService } from '../../services/sparkle.service';

/** The fairy colours a sparkle can have (see `--winx-*` in _theme.scss). */
export const SPARKLE_COLORS = ['bloom', 'stella', 'flora', 'musa', 'tecna', 'aisha'];

/** At most one new sparkle per this many ms, and never more than MAX_SPARKLES on screen. */
const SPAWN_INTERVAL_MS = 35;
const MAX_SPARKLES = 24;
const LIFETIME_MS = 700;

/**
 * Draws small sparkles that follow the mouse and fade out, while `SparkleService.active()` is on.
 * Purely decorative: hidden from screen readers and never catches clicks.
 */
@Component({
  selector: 'app-sparkle-trail',
  template: '',
  styleUrl: './sparkle-trail.scss',
  host: { 'aria-hidden': 'true' },
})
export class SparkleTrail {
  private readonly host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly document = inject(DOCUMENT);
  private readonly sparkles = inject(SparkleService);
  private lastSpawn = -Infinity;
  private colorIndex = 0;

  private readonly onMove = (event: PointerEvent) => this.spawn(event.clientX, event.clientY);

  constructor() {
    effect((onCleanup) => {
      if (!this.sparkles.active()) return;
      this.document.addEventListener('pointermove', this.onMove, { passive: true });
      onCleanup(() => {
        this.document.removeEventListener('pointermove', this.onMove);
        this.host.replaceChildren();
      });
    });
    inject(DestroyRef).onDestroy(() =>
      this.document.removeEventListener('pointermove', this.onMove),
    );
  }

  /** Adds one sparkle at (x, y), unless one was added just now or there are too many already. */
  spawn(x: number, y: number, now = performance.now()): void {
    if (now - this.lastSpawn < SPAWN_INTERVAL_MS || this.host.childElementCount >= MAX_SPARKLES) {
      return;
    }
    this.lastSpawn = now;

    const sparkle = this.document.createElement('span');
    const color = SPARKLE_COLORS[this.colorIndex++ % SPARKLE_COLORS.length];
    sparkle.className = `sparkle sparkle--${color}`;
    sparkle.style.left = `${x}px`;
    sparkle.style.top = `${y}px`;
    this.host.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), LIFETIME_MS);
  }
}
