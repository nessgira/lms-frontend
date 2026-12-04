import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CourseService } from '../course.service';
import { ErrorMessage } from '../../../shared/components/error-message/error-message';

/** Same limit as the `courses.name` column in the database. */
export const COURSE_NAME_MAX_LENGTH = 255;

/** Field error as returned by the backend on a 400: `[{ "field": "name", "message": "..." }]`. */
interface FieldError {
  field: string;
  message: string;
}

/** Like `Validators.required`, but a name of only spaces is empty too (the backend uses `@NotBlank`). */
const notBlank = (control: AbstractControl<string>): ValidationErrors | null =>
  control.value?.trim() ? null : { required: true };

/** Page where a coach creates a new course; afterwards the coach goes back to the dashboard. */
@Component({
  selector: 'app-create-course',
  imports: [ReactiveFormsModule, RouterLink, ErrorMessage],
  templateUrl: './create-course.html',
  styleUrl: './create-course.scss',
})
export class CreateCourse {
  private readonly courseService = inject(CourseService);
  private readonly router = inject(Router);

  protected readonly maxLength = COURSE_NAME_MAX_LENGTH;
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [notBlank, Validators.maxLength(COURSE_NAME_MAX_LENGTH)]],
  });
  protected readonly saving = signal(false);
  protected readonly error = signal<HttpErrorResponse | null>(null);

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    this.courseService.createCourse({ name: this.form.controls.name.value.trim() }).subscribe({
      next: () => this.router.navigateByUrl('/dashboard'),
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        if (!this.showFieldErrors(error)) {
          this.error.set(error);
        }
      },
    });
  }

  /** Puts the backend's validation messages under the matching field; false if there are none. */
  private showFieldErrors(error: HttpErrorResponse): boolean {
    if (error.status !== 400 || !Array.isArray(error.error)) {
      return false;
    }
    const nameError = (error.error as FieldError[]).find((e) => e.field === 'name');
    if (!nameError) {
      return false;
    }
    this.form.controls.name.setErrors({ server: nameError.message });
    return true;
  }
}
