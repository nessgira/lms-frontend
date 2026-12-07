import { Component, inject, input, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ModuleService } from '../module.service';
import { Module } from '../module.model';
import { ErrorMessage } from '../../../shared/components/error-message/error-message';

@Component({
  selector: 'app-course-modules',
  imports: [ErrorMessage],
  templateUrl: './course-modules.html',
  styleUrl: './course-modules.scss',
})
export class CourseModules implements OnInit {
  private readonly moduleService = inject(ModuleService);

  /** Filled from the route parameter `:courseId` (see `withComponentInputBinding` in app.config.ts). */
  readonly courseId = input.required<string>();

  protected readonly modules = signal<Module[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<HttpErrorResponse | null>(null);

  ngOnInit(): void {
    this.moduleService.getModulesForCourse(this.courseId()).subscribe({
      next: (modules) => {
        this.modules.set(modules);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(error);
        this.loading.set(false);
      },
    });
  }
}
