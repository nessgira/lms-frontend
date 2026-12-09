import { Component, ElementRef, input, signal, viewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/** The three parts of a class name: TOPIC_YYYY_MM. */
type Part = 'topic' | 'year' | 'month';

/** Rewrites what the user typed into a part so that it only holds what that part accepts. */
const CLEAN: Record<Part, (raw: string) => string> = {
  // Letters only (A to Z, as the backend), always in capitals.
  topic: (raw) => raw.replace(/[^a-zA-Z]/g, '').toUpperCase(),
  // Digits only, 4 at most.
  year: (raw) => raw.replace(/\D/g, '').slice(0, 4),
  // Digits only, 2 at most.
  month: (raw) => raw.replace(/\D/g, '').slice(0, 2),
};

/** The part that comes after each part, where the focus goes when a part is complete. */
const NEXT: Record<Part, Part | null> = { topic: 'year', year: 'month', month: null };
const PREVIOUS: Record<Part, Part | null> = { topic: null, year: 'topic', month: 'year' };

/**
 * Class name field split in three boxes, like a date of birth field:
 * `[TOPIC] _ [YYYY] _ [MM]`. The underscores are already there, and each box only
 * accepts what it should (capital letters, then 4 digits, then 2 digits).
 *
 * It is a form control like a plain `<input>` (`formControlName="name"`): its value is
 * the whole name, e.g. `JAVA_2026_11`, so the form keeps validating the name as a whole.
 */
@Component({
  selector: 'app-class-name-input',
  templateUrl: './class-name-input.html',
  styleUrl: './class-name-input.scss',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: ClassNameInput, multi: true }],
})
export class ClassNameInput implements ControlValueAccessor {
  /** Id of the first box, so that a `<label for="...">` focuses it. */
  readonly inputId = input('class-name');
  /** Id of the element that labels the whole field. */
  readonly labelledBy = input<string | null>(null);
  /** Id of the help text under the field. */
  readonly describedBy = input<string | null>(null);
  /** Shows the boxes in red. */
  readonly invalid = input(false);

  protected readonly parts = { topic: signal(''), year: signal(''), month: signal('') };
  // The three `<input>` elements of the template (`#topic`, `#year`, `#month`).
  // Angular only allows viewChild() as the direct value of a class member, hence three members.
  private readonly topicBox = viewChild.required<ElementRef<HTMLInputElement>>('topic');
  private readonly yearBox = viewChild.required<ElementRef<HTMLInputElement>>('year');
  private readonly monthBox = viewChild.required<ElementRef<HTMLInputElement>>('month');
  protected readonly disabled = signal(false);

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  /** Called on every keystroke (and paste) in one of the boxes. */
  protected onInput(part: Part): void {
    const box = this.box(part);
    const raw = box.value;
    const clean = CLEAN[part](raw);

    if (clean !== raw) {
      // Rewrite the box ourselves: a [value] binding would not do it when the clean value is
      // the same as before (e.g. a digit typed in the topic), and the digit would stay visible.
      // Keep the cursor where it was, minus the characters we removed before it.
      const cursor = CLEAN[part](raw.slice(0, box.selectionStart ?? raw.length)).length;
      box.value = clean;
      box.setSelectionRange(cursor, cursor);
    }

    this.parts[part].set(clean);
    this.onChange(this.value());

    // Go to the next box when this one is complete: 4 digits typed in the year,
    // or an underscore typed (the topic has no fixed length).
    const complete = part === 'year' ? clean.length === 4 : raw.includes('_');
    const next = NEXT[part];
    if (complete && next && box.selectionStart === clean.length) {
      this.box(next).focus();
      this.box(next).select();
    }
  }

  /**
   * The field is "touched" once the focus leaves the three boxes, not when it goes from one
   * box to the next: otherwise it would turn red while the user is still filling it in.
   */
  protected onFocusOut(event: FocusEvent): void {
    const group = event.currentTarget as HTMLElement;
    if (!group.contains(event.relatedTarget as Node | null)) {
      this.onTouched();
    }
  }

  /** Backspace in an empty box goes back to the end of the previous one. */
  protected onKeydown(part: Part, event: KeyboardEvent): void {
    const previous = PREVIOUS[part];
    if (event.key === 'Backspace' && previous && this.box(part).value === '') {
      event.preventDefault();
      const box = this.box(previous);
      box.focus();
      box.setSelectionRange(box.value.length, box.value.length);
    }
  }

  private box(part: Part): HTMLInputElement {
    const boxes = { topic: this.topicBox, year: this.yearBox, month: this.monthBox };
    return boxes[part]().nativeElement;
  }

  /** The whole name; empty when the three boxes are empty, so that `required` applies. */
  private value(): string {
    const { topic, year, month } = this.parts;
    if (!topic() && !year() && !month()) {
      return '';
    }
    return `${topic()}_${year()}_${month()}`;
  }

  // ControlValueAccessor: how Angular forms talk to this component.

  /** The form sets the value (at start, or with setValue/reset): split it into the boxes. */
  writeValue(value: string | null): void {
    const [topic = '', year = '', month = ''] = (value ?? '').split('_');
    this.parts.topic.set(CLEAN.topic(topic));
    this.parts.year.set(CLEAN.year(year));
    this.parts.month.set(CLEAN.month(month));
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
