import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';
import { form, required } from '@angular/forms/signals';
import { HttpErrorResponse } from '@angular/common/http';
import { describe, it, expect, beforeEach } from 'vitest';
import { ErrorMessage } from './error-message';

describe('ErrorMessage', () => {
  let fixture: ComponentFixture<ErrorMessage>;
  let component: ErrorMessage;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ErrorMessage] }).compileComponents();
    fixture = TestBed.createComponent(ErrorMessage);
    component = fixture.componentInstance;
    el = fixture.nativeElement;
  });

  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };

  const httpError = (status: number, error: unknown = null) =>
    new HttpErrorResponse({ status, error });

  it('renders nothing without inputs', async () => {
    await render();
    expect(el.querySelector('[role="alert"]')).toBeNull();
  });

  describe('field errors', () => {
    it('hides the error while the field is untouched', async () => {
      fixture.componentRef.setInput('control', new FormControl('', Validators.required));
      await render();
      expect(component.fieldMessage()).toBeNull();
    });

    it('hides the message when the field is valid', async () => {
      const control = new FormControl('ok', Validators.required);
      control.markAsTouched();
      fixture.componentRef.setInput('control', control);
      await render();
      expect(component.fieldMessage()).toBeNull();
    });

    it.each([
      ['required', Validators.required, '', 'This field is required.'],
      ['email', Validators.email, 'nope', 'Please enter a valid email address.'],
      ['minlength', Validators.minLength(5), 'ab', 'Use at least 5 characters.'],
      ['maxlength', Validators.maxLength(2), 'abc', 'Use at most 2 characters.'],
      ['pattern', Validators.pattern(/^\d+$/), 'abc', 'The format is not valid.'],
    ])('shows the %s message', async (_name, validator, value, expected) => {
      const control = new FormControl(value, validator);
      control.markAsTouched();
      fixture.componentRef.setInput('control', control);
      await render();
      expect(el.querySelector('.invalid-feedback')?.textContent).toContain(expected);
    });

    it('shows a server message set on the field', async () => {
      const control = new FormControl('x');
      control.setErrors({ server: 'Email already in use.' });
      control.markAsDirty();
      fixture.componentRef.setInput('control', control);
      await render();
      expect(component.fieldMessage()).toBe('Email already in use.');
    });

    it('falls back for unknown validators', async () => {
      const control = new FormControl('x');
      control.setErrors({ somethingCustom: true });
      control.markAsTouched();
      fixture.componentRef.setInput('control', control);
      await render();
      expect(component.fieldMessage()).toBe('This value is not valid.');
    });
  });

  describe('signal form fields', () => {
    const nameField = (name: string) =>
      TestBed.runInInjectionContext(() =>
        form(signal({ name }), (p) => required(p.name, { message: 'Name is required.' })),
      ).name;

    it('hides the error while the field is untouched', async () => {
      fixture.componentRef.setInput('field', nameField(''));
      await render();
      expect(component.fieldMessage()).toBeNull();
    });

    it('shows the message of the first error once touched', async () => {
      const field = nameField('');
      fixture.componentRef.setInput('field', field);
      await render();

      field().markAsTouched();
      await render();

      expect(el.querySelector('.invalid-feedback')?.textContent).toContain('Name is required.');
    });
  });

  describe('backend errors', () => {
    it.each([
      [0, 'Cannot reach the server. Please try again later.'],
      [401, 'Your session has expired. Please log in again.'],
      [403, 'You do not have permission to do this.'],
    ])('maps status %i to a friendly message', async (status, expected) => {
      fixture.componentRef.setInput('httpError', httpError(status));
      await render();
      expect(el.querySelector('.alert-danger')?.textContent).toContain(expected);
    });

    it('uses ProblemDetail.detail from Spring', async () => {
      fixture.componentRef.setInput(
        'httpError',
        httpError(400, { detail: 'Course title is required.' }),
      );
      await render();
      expect(component.backendMessage()).toBe('Course title is required.');
    });

    it('uses the first message of our own error list', async () => {
      fixture.componentRef.setInput(
        'httpError',
        httpError(400, [{ field: null, message: 'profile could not be updated' }]),
      );
      await render();
      expect(component.backendMessage()).toBe('profile could not be updated');
    });

    it('falls back to error.message', async () => {
      fixture.componentRef.setInput('httpError', httpError(409, { message: 'Already enrolled.' }));
      await render();
      expect(component.backendMessage()).toBe('Already enrolled.');
    });

    it('shows a generic message and the status code for unknown errors', async () => {
      fixture.componentRef.setInput('httpError', httpError(500));
      await render();
      expect(component.backendMessage()).toBe('Something went wrong. Please try again.');
      expect(el.querySelector('.error-code')?.textContent).toContain('500');
    });
  });
});
