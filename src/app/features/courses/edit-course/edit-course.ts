import { Skeleton } from '../../../shared/components/skeleton/skeleton';
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CourseService } from '../course.service';
import { COURSE_NAME_MAX_LENGTH } from '../create-course/create-course';
import { ErrorMessage } from '../../../shared/components/error-message/error-message';
import { notBlank, showFieldErrors } from '../../../shared/forms/form-errors';

/** COU-2: page where a coach changes the name of a course; afterwards the coach goes back to the course. */
@Component({
  selector: 'app-edit-course',
  imports: [Skeleton, ReactiveFormsModule, RouterLink, ErrorMessage],
  templateUrl: './edit-course.html',
  styleUrl: '../create-course/create-course.scss',
})
export class EditCourse implements OnInit {
  private readonly courseService = inject(CourseService);
  private readonly router = inject(Router);

  /** Filled from the route parameter `:courseId` (see `withComponentInputBinding` in app.config.ts). */
  readonly courseId = input.required<string>();

  protected readonly maxLength = COURSE_NAME_MAX_LENGTH;
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [notBlank, Validators.maxLength(COURSE_NAME_MAX_LENGTH)]],
  });
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  /** The course could not be loaded (e.g. 404): the page shows only this error, no form. */
  protected readonly loadError = signal<HttpErrorResponse | null>(null);
  /** Saving failed with an error that belongs to no field (e.g. 403, server down). */
  protected readonly error = signal<HttpErrorResponse | null>(null);

  ngOnInit(): void {
    // Start from the current name, so the coach only has to change what is different.
    this.courseService.getCourse(this.courseId()).subscribe({
      next: (course) => {
        this.form.setValue({ name: course.name });
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.loadError.set(error);
        this.loading.set(false);
      },
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    const name = this.form.controls.name.value.trim();
    this.courseService.updateCourse(this.courseId(), { name }).subscribe({
      next: () => this.router.navigate(['/courses', this.courseId()]),
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        if (!showFieldErrors(error, this.form.controls)) {
          this.error.set(error);
        }
      },
    });
  }
}
