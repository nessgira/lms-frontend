import {Component, computed, inject, input, signal} from '@angular/core';
import {SubmoduleService} from '../submodule.service';
import {Router, RouterLink} from '@angular/router';
import {FormsModule, NonNullableFormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {notBlank, showFieldErrors} from '../../../shared/forms/form-errors';
import {HttpErrorResponse} from '@angular/common/http';
import {ErrorMessage} from '../../../shared/components/error-message/error-message';

export const SUBMODULE_NAME_MAX_LENGTH = 255;

@Component({
  imports: [
    ErrorMessage,
    FormsModule,
    ReactiveFormsModule,
    RouterLink
  ],
  selector: 'app-create-submodule',
  styleUrl: '../../courses/create-course/create-course.scss',
  templateUrl: './create-submodule.html',
})
export class CreateSubmodule {
  private readonly submoduleService = inject(SubmoduleService);
  private readonly router = inject(Router);

  readonly moduleId = input.required<string>();

  protected readonly backLink = computed(() => ['/modules', this.moduleId()]);
  protected readonly maxLength = SUBMODULE_NAME_MAX_LENGTH;
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [notBlank, Validators.maxLength(SUBMODULE_NAME_MAX_LENGTH)]],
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
    const name = this.form.controls.name.value.trim();
    this.submoduleService.createSubmodule({ name, moduleId: this.moduleId() }).subscribe({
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
