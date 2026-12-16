import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CourseService } from '../course.service';
import { ErrorMessage } from '../../../shared/components/error-message/error-message';
import { notBlank, showFieldErrors } from '../../../shared/forms/form-errors';

/** Same limit as the `courses.name` column in the database. */
export const COURSE_NAME_MAX_LENGTH = 255;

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
      next: (course) =>
        this.router.navigateByUrl('/dashboard', {
          state: { success: `Course "${course.name}" created.` },
        }),
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        if (!showFieldErrors(error, this.form.controls)) {
          this.error.set(error);
        }
      },
    });
  }
}
