import { Component, inject, input, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ModuleService } from '../module.service';
import { CourseService } from '../../courses/course.service';
import { loadSignal } from '../../../shared/data/load-state';
import { ErrorMessage } from '../../../shared/components/error-message/error-message';
import { notBlank, showFieldErrors } from '../../../shared/forms/form-errors';

/** Same limit as the `modules.name` column in the database. */
export const MODULE_NAME_MAX_LENGTH = 255;

/**
 * Page where a coach creates a module. Linking it to a course right away is optional
 * (domain-rules §3): the module can also be created first and linked later.
 */
@Component({
  selector: 'app-create-module',
  imports: [ReactiveFormsModule, RouterLink, ErrorMessage],
  templateUrl: './create-module.html',
  styleUrl: '../../courses/create-course/create-course.scss',
})
export class CreateModule implements OnInit {
  private readonly moduleService = inject(ModuleService);
  private readonly router = inject(Router);

  /** From `?courseId=`: the course to link the new module to, picked already. */
  readonly courseId = input<string>();

  protected readonly maxLength = MODULE_NAME_MAX_LENGTH;
  protected readonly courses = loadSignal(inject(CourseService).getCourses());
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [notBlank, Validators.maxLength(MODULE_NAME_MAX_LENGTH)]],
    courseId: [''], // '' = no course (yet)
  });
  protected readonly saving = signal(false);
  protected readonly error = signal<HttpErrorResponse | null>(null);

  ngOnInit(): void {
    // Query inputs are only set after the constructor.
    this.form.controls.courseId.setValue(this.courseId() ?? '');
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { name, courseId } = this.form.getRawValue();
    this.saving.set(true);
    this.error.set(null);
    this.moduleService.createModule({ name: name.trim(), courseId: courseId || null }).subscribe({
      next: (module) =>
        this.router.navigateByUrl('/dashboard', {
          state: { success: `Module "${module.name}" created.` },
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
