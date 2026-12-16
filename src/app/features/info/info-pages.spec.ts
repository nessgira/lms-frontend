import { TestBed } from '@angular/core/testing';
import { Type } from '@angular/core';
import { Privacy } from './privacy';
import { Accessibility } from './accessibility';
import { Help } from './help';

describe('info pages', () => {
  const titleOf = async (page: Type<unknown>) => {
    const fixture = TestBed.createComponent(page);
    await fixture.whenStable();
    return (fixture.nativeElement as HTMLElement).querySelector('h1')?.textContent;
  };

  it('show the privacy, accessibility and help information', async () => {
    expect(await titleOf(Privacy)).toBe('Privacy');
    expect(await titleOf(Accessibility)).toBe('Accessibility');
    expect(await titleOf(Help)).toBe('Help');
  });
});
