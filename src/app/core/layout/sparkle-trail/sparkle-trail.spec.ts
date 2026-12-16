import { TestBed } from '@angular/core/testing';
import { SparkleTrail } from './sparkle-trail';
import { SparkleService } from '../../services/sparkle.service';
import { signal } from '@angular/core';

describe('SparkleTrail', () => {
  const active = signal(false);

  const render = async () => {
    TestBed.configureTestingModule({
      imports: [SparkleTrail],
      providers: [{ provide: SparkleService, useValue: { active } }],
    });
    const fixture = TestBed.createComponent(SparkleTrail);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  };
  const move = (x: number, y: number) =>
    document.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: y }));

  beforeEach(() => active.set(false));
  afterEach(() => vi.useRealTimers());

  it('draws nothing while the trail is off', async () => {
    const { el } = await render();
    move(10, 20);
    expect(el.childElementCount).toBe(0);
  });

  it('adds a fading sparkle where the mouse moves while it is on, and removes it afterwards', async () => {
    active.set(true);
    const { fixture, el } = await render();
    vi.useFakeTimers();
    move(10, 20);

    const sparkle = el.querySelector('.sparkle') as HTMLElement;
    expect(sparkle.classList).toContain('sparkle--bloom');
    expect(sparkle.style.left).toBe('10px');
    expect(sparkle.style.top).toBe('20px');
    expect(fixture.nativeElement.getAttribute('aria-hidden')).toBe('true');

    vi.advanceTimersByTime(700);
    expect(el.childElementCount).toBe(0);
  });

  it('limits how often and how many sparkles are added', async () => {
    const { fixture, el } = await render();
    const trail = fixture.componentInstance;
    trail.spawn(0, 0, 1000);
    trail.spawn(0, 0, 1010); // too soon
    expect(el.childElementCount).toBe(1);

    for (let i = 1; i < 40; i++) trail.spawn(0, 0, 1000 + i * 50);
    expect(el.childElementCount).toBe(24);
  });

  it('stops and clears the trail when it is turned off', async () => {
    active.set(true);
    const { fixture, el } = await render();
    move(10, 20);
    active.set(false);
    await fixture.whenStable();
    expect(el.childElementCount).toBe(0);
    move(30, 40);
    expect(el.childElementCount).toBe(0);
  });
});
