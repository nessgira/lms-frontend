import {Component, inject, signal} from '@angular/core';
import {FormBuilder, ReactiveFormsModule} from '@angular/forms';
import {HttpErrorResponse} from '@angular/common/http';
import {ClassesService} from '../classes.service';
import {ErrorMessage} from '../../../shared/components/error-message/error-message';
import {Router, RouterLink} from '@angular/router';

@Component({
  imports: [
    ReactiveFormsModule,
    ErrorMessage,
    RouterLink
  ],
  selector: 'app-create-class',
  styleUrl: './create-class.scss',
  templateUrl: './create-class.html',
})
export class CreateClass {
  private readonly classesService = inject(ClassesService);
  private readonly router = inject(Router);

  protected readonly form = inject(FormBuilder).group({
    name: ['']
  });
  protected readonly error = signal<HttpErrorResponse | null>(null);

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error.set(null);
    this.classesService.createClass(
      { name: this.form.controls.name.value ?? '' }
    ).subscribe({
      next: () => this.router.navigateByUrl('/dashboard'),
      error: (error: HttpErrorResponse) => {
          this.error.set(error);
      },
    });
  }
}
