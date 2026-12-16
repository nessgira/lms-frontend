import { Skeleton } from '../../../shared/components/skeleton/skeleton';
import { Component, inject, input, OnInit, signal, computed } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ModuleService } from '../module.service';
import { MODULE_NAME_MAX_LENGTH } from '../create-module/create-module';
import { ErrorMessage } from '../../../shared/components/error-message/error-message';
import { notBlank, showFieldErrors } from '../../../shared/forms/form-errors';

/**
 * MOD-2: page where a coach changes the name of a module, opened from a course overview;
 * afterwards the coach goes back to that course. A module exists once (domain-rules §3),
 * so the new name shows in every course it is linked to.
 */
@Component({
  selector: 'app-edit-module',
  imports: [Skeleton, ReactiveFormsModule, RouterLink, ErrorMessage],
  templateUrl: './edit-module.html',
  styleUrl: '../../courses/create-course/create-course.scss',
})
export class EditModule implements OnInit {
  private readonly moduleService = inject(ModuleService);
  private readonly router = inject(Router);

  /** Filled from the route parameters (see `withComponentInputBinding` in app.config.ts). */
  readonly courseId = input.required<string>();
  readonly moduleId = input.required<string>();

  /** Back to the course the coach came from, or to the module library. */
  protected readonly backLink = computed(() => {
    const courseId = this.courseId();
    return courseId ? ['/courses', courseId] : ['/modules'];
  });
  protected readonly maxLength = MODULE_NAME_MAX_LENGTH;
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [notBlank, Validators.maxLength(MODULE_NAME_MAX_LENGTH)]],
  });
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  /** The module could not be loaded (e.g. 404): the page shows only this error, no form. */
  protected readonly loadError = signal<HttpErrorResponse | null>(null);
  /** Saving failed with an error that belongs to no field (e.g. 403, server down). */
  protected readonly error = signal<HttpErrorResponse | null>(null);

  ngOnInit(): void {
    // Start from the current name, so the coach only has to change what is different.
    this.moduleService.getModule(this.moduleId()).subscribe({
      next: (module) => {
        this.form.setValue({ name: module.name });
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
    this.moduleService.updateModule(this.moduleId(), { name }).subscribe({
      next: () => this.router.navigate(this.backLink()),
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        if (!showFieldErrors(error, this.form.controls)) {
          this.error.set(error);
        }
      },
    });
  }
}
