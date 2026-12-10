import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ClassNameInput } from './class-name-input';

/** Uses the field as the create-class form does: bound to a form control. */
@Component({
  imports: [ReactiveFormsModule, ClassNameInput],
  template: `<app-class-name-input [formControl]="name" />`,
})
class Host {
  readonly name = new FormControl('', { nonNullable: true });
}

describe('ClassNameInput', () => {
  let fixture: ComponentFixture<Host>;
  let control: FormControl<string>;
  let el: HTMLElement;

  const topic = () => el.querySelector('.class-name-input__topic') as HTMLInputElement;
  const year = () => el.querySelector('.class-name-input__year') as HTMLInputElement;
  const month = () => el.querySelector('.class-name-input__month') as HTMLInputElement;

  /** Puts `value` in the box, with the cursor at `cursor` (the end by default), as typing would. */
  const type = (box: HTMLInputElement, value: string, cursor = value.length) => {
    box.focus();
    box.value = value;
    box.setSelectionRange(cursor, cursor);
    box.dispatchEvent(new Event('input'));
  };

  const pressBackspace = (box: HTMLInputElement) => {
    const event = new KeyboardEvent('keydown', { key: 'Backspace', cancelable: true });
    box.dispatchEvent(event);
    return event;
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    control = fixture.componentInstance.name;
    el = fixture.nativeElement;
    document.body.appendChild(el); // so that the boxes can take the focus
    await fixture.whenStable();
  });

  afterEach(() => el.remove());

  it('shows the underscores between the three boxes', () => {
    const separators = [...el.querySelectorAll('.class-name-input__separator')];
    expect(separators.map((s) => s.textContent)).toEqual(['_', '_']);
  });

  describe('what each box accepts', () => {
    it('keeps only the letters of the topic, in capitals', () => {
      type(topic(), 'ja1v-a é');

      expect(topic().value).toBe('JAVA');
    });

    it('keeps only 4 digits in the year', () => {
      type(year(), '2a0-2 67');

      expect(year().value).toBe('2026');
    });

    it('keeps only 2 digits in the month', () => {
      type(month(), '1x15');

      expect(month().value).toBe('11');
    });

    it('removes a character that is refused even when the box value stays the same', () => {
      type(topic(), 'JAVA');
      type(topic(), 'JAVA1');

      expect(topic().value).toBe('JAVA');
    });

    it('keeps the cursor where it was when a character is removed', () => {
      type(topic(), 'ja1va', 3); // "1" typed after "ja"

      expect(topic().value).toBe('JAVA');
      expect(topic().selectionStart).toBe(2);
    });
  });

  describe('the form control', () => {
    it('is the whole name, joined with underscores', () => {
      type(topic(), 'java');
      type(year(), '2026');
      type(month(), '11');

      expect(control.value).toBe('JAVA_2026_11');
      expect(control.dirty).toBe(true);
    });

    it('keeps the underscores while a box is empty, so the format is not valid', () => {
      type(topic(), 'JAVA');
      type(month(), '11');

      expect(control.value).toBe('JAVA__11');
    });

    it('is empty when the three boxes are empty, so the name is "required"', () => {
      type(topic(), 'J');
      type(topic(), '');

      expect(control.value).toBe('');
    });

    it('fills the boxes when the form sets the value, and empties them on reset', async () => {
      control.setValue('JAVA_2026_11');
      await fixture.whenStable();
      expect([topic().value, year().value, month().value]).toEqual(['JAVA', '2026', '11']);

      control.reset();
      await fixture.whenStable();
      expect([topic().value, year().value, month().value]).toEqual(['', '', '']);
    });

    it('is not touched while the focus goes from one box to the next', () => {
      topic().focus();
      year().focus();

      expect(control.touched).toBe(false);
    });

    it('is touched once the focus leaves the three boxes', () => {
      month().focus();
      month().blur();

      expect(control.touched).toBe(true);
    });

    it('disables the three boxes when the control is disabled', async () => {
      control.disable();
      await fixture.whenStable();

      expect([topic().disabled, year().disabled, month().disabled]).toEqual([true, true, true]);
    });
  });

  describe('moving between the boxes', () => {
    it('goes to the year when an underscore is typed in the topic', () => {
      type(topic(), 'JAVA_');

      expect(topic().value).toBe('JAVA');
      expect(document.activeElement).toBe(year());
    });

    it('goes to the month once the 4 digits of the year are typed', () => {
      type(year(), '202');
      expect(document.activeElement).toBe(year());

      type(year(), '2026');
      expect(document.activeElement).toBe(month());
    });

    it('stays in the year when a digit is changed in the middle', () => {
      type(year(), '2016', 2); // "1" typed over the "2" of 2026, cursor after it

      expect(document.activeElement).toBe(year());
    });

    it('goes back to the end of the previous box on backspace in an empty box', () => {
      type(year(), '2026');
      month().focus();

      const event = pressBackspace(month());

      expect(event.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(year());
      expect(year().selectionStart).toBe(4);
    });

    it('lets backspace erase normally in a box that is not empty', () => {
      type(month(), '11');

      const event = pressBackspace(month());

      expect(event.defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(month());
    });
  });
});
