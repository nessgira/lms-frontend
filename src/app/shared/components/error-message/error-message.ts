import { Component, computed, effect, input, signal } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { FieldTree } from '@angular/forms/signals';

const FIELD_MESSAGES: Record<string, (e: any) => string> = {
  required: () => 'This field is required.',
  email: () => 'Please enter a valid email address.',
  minlength: (e) => `Use at least ${e.requiredLength} characters.`,
  maxlength: (e) => `Use at most ${e.requiredLength} characters.`,
  pattern: () => 'The format is not valid.',
  server: (e) => e, // set by the form when the backend rejects a field
};

@Component({
  selector: 'app-error-message',
  templateUrl: './error-message.html',
  styleUrl: './error-message.scss',
})
export class ErrorMessage {
  control = input<AbstractControl | null>(null); // one form field (reactive forms)
  field = input<FieldTree<unknown> | null>(null); // one form field (signal forms)
  httpError = input<HttpErrorResponse | null>(null); // a backend error

  // Form controls are not signals: count their events (value, status, touched) so the message updates.
  private readonly controlChanges = signal(0);

  constructor() {
    effect((onCleanup) => {
      const subscription = this.control()?.events.subscribe(() =>
        this.controlChanges.update((n) => n + 1),
      );
      onCleanup(() => subscription?.unsubscribe());
    });
  }

  fieldMessage = computed(() => {
    const field = this.field()?.();
    if (field) {
      // Signal forms: the validators in the form's schema carry their own message.
      const [error] = field.errors();
      if (!error || !field.touched()) return null;
      return error.message ?? 'This value is not valid.';
    }

    this.controlChanges();
    const c = this.control();
    const errors = c?.errors;

    if (!c || !errors || !(c.touched || c.dirty)) return null;
    const [key, value] = Object.entries(errors)[0];

    return FIELD_MESSAGES[key]?.(value) ?? 'This value is not valid.';
  });

  backendMessage = computed(() => {
    const err = this.httpError();
    if (!err) return null;
    if (err.status === 0) return 'Cannot reach the server. Please try again later.';
    if (err.status === 401) return 'Your session has expired. Please log in again.';
    if (err.status === 403) return 'You do not have permission to do this.';
    // Our backend answers with a list of field errors: [{ "field": ..., "message": ... }]
    const firstMessage = Array.isArray(err.error) ? err.error[0]?.message : undefined;
    return (
      firstMessage ??
      err.error?.detail ??
      err.error?.message ??
      'Something went wrong. Please try again.'
    );
  });
}
