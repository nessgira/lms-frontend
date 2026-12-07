import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, ValidationErrors } from '@angular/forms';

/** Like `Validators.required`, but a value of only spaces is empty too (the backend uses `@NotBlank`). */
export const notBlank = (control: AbstractControl<string>): ValidationErrors | null =>
  control.value?.trim() ? null : { required: true };

/** Field error as returned by the backend on a 400: `[{ "field": "name", "message": "..." }]`. */
interface FieldError {
  field: string;
  message: string;
}

/**
 * Puts the backend's validation messages (400) under the matching form fields.
 * Returns false when there was nothing to show, so the caller shows the error as a whole.
 */
export const showFieldErrors = (
  error: HttpErrorResponse,
  controls: Record<string, AbstractControl>,
): boolean => {
  if (error.status !== 400 || !Array.isArray(error.error)) {
    return false;
  }
  let shown = false;
  for (const { field, message } of error.error as FieldError[]) {
    const control = controls[field];
    if (control) {
      control.setErrors({ server: message });
      control.markAsTouched();
      shown = true;
    }
  }
  return shown;
};
