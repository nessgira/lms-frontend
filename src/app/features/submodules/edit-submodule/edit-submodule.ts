import { Skeleton } from '../../../shared/components/skeleton/skeleton';
import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SubmoduleService } from '../submodule.service';
import { SUBMODULE_NAME_MAX_LENGTH } from '../create-submodule/create-submodule';
import { ErrorMessage } from '../../../shared/components/error-message/error-message';
import { notBlank, showFieldErrors } from '../../../shared/forms/form-errors';

/**
 * Page where a coach changes the name of a submodule (PUT /api/submodules/{id}). A submodule
 * exists once (domain-rules §3), so the new name shows in every module it is linked to.
 * Afterwards the coach goes back to the page in `back` (the submodule page they came from).
 */
@Component({
  selector: 'app-edit-submodule',
  imports: [Skeleton, ReactiveFormsModule, RouterLink, ErrorMessage],
  templateUrl: './edit-submodule.html',
  styleUrl: '../../courses/create-course/create-course.scss',
})
export class EditSubmodule implements OnInit {
  private readonly submoduleService = inject(SubmoduleService);
  private readonly router = inject(Router);

  /** Filled from the route parameter `:submoduleId`. */
  readonly submoduleId = input.required<string>();
  /** Filled from the query parameter `?back=`: the page to return to. */
  readonly back = input<string>();

  /** Only paths inside the app are followed; otherwise back to the submodule in the library. */
  protected readonly backLink = computed(() => {
    const back = this.back();
    return back?.startsWith('/') && !back.startsWith('//')
      ? back
      : `/sub-modules/${encodeURIComponent(this.submoduleId())}`;
  });
  protected readonly maxLength = SUBMODULE_NAME_MAX_LENGTH;
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [notBlank, Validators.maxLength(SUBMODULE_NAME_MAX_LENGTH)]],
  });
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  /** The submodule could not be loaded (e.g. 404): the page shows only this error, no form. */
  protected readonly loadError = signal<HttpErrorResponse | null>(null);
  /** Saving failed with an error that belongs to no field (e.g. 403, server down). */
  protected readonly error = signal<HttpErrorResponse | null>(null);

  ngOnInit(): void {
    this.submoduleService.getSubmodule(this.submoduleId()).subscribe({
      next: (submodule) => {
        this.form.setValue({ name: submodule.name });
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
    this.submoduleService.updateSubmodule(this.submoduleId(), { name }).subscribe({
      next: () => this.router.navigateByUrl(this.backLink()),
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        if (!showFieldErrors(error, this.form.controls)) {
          this.error.set(error);
        }
      },
    });
  }
}
