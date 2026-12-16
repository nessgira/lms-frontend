import { Component, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { EMPTY, map, switchMap } from 'rxjs';
import { ClassesService } from '../classes.service';
import { LOADING, LoadState, toLoadState } from '../../../shared/data/load-state';
import { ClassGroupOverview, StudentProgress } from '../classes.model';
import { ErrorMessage } from '../../../shared/components/error-message/error-message';
import { AuthService } from '../../../core/auth/auth.service';
import { ProgressBar } from '../../../shared/components/progress-bar/progress-bar';

@Component({
  imports: [ErrorMessage, RouterLink, ProgressBar],
  selector: 'app-class-overview',
  styleUrl: './class-overview.scss',
  templateUrl: './class-overview.html',
})
export class ClassOverview {
  private readonly classesService = inject(ClassesService);

  readonly classId = input.required<string>();

  /** Coaches can open a student's profile. */
  protected readonly isCoach = inject(AuthService).isCoach;

  protected readonly state = signal<LoadState<ClassGroupOverview>>(LOADING);

  /** The course of this class, if any: the class overview has no course, the user's classes do. */
  protected readonly courseId = signal<string | null>(null);

  /** Coaches only: how far every student is in the course of the class. */
  protected readonly progress = signal<LoadState<StudentProgress[]> | null>(null);
  protected readonly progressOf = computed(() => {
    const byStudent = new Map((this.progress()?.data ?? []).map((p) => [p.studentId, p]));
    return (studentId: string) => byStudent.get(studentId) ?? null;
  });

  constructor() {
    // Reload whenever the route's :classId changes; the component is reused between classes.
    toObservable(this.classId)
      .pipe(
        switchMap((classId) => this.classesService.getClassOverview(classId).pipe(toLoadState)),
        takeUntilDestroyed(),
      )
      .subscribe((state) => this.state.set(state));

    toObservable(this.classId)
      .pipe(
        switchMap((classId) =>
          this.classesService
            .getMyClasses()
            .pipe(map((classes) => classes.find((c) => c.id === classId)?.courseId ?? null)),
        ),
        takeUntilDestroyed(),
      )
      .subscribe({ next: (courseId) => this.courseId.set(courseId), error: () => undefined });

    toObservable(this.classId)
      .pipe(
        switchMap((classId) =>
          this.isCoach() ? this.classesService.getClassProgress(classId).pipe(toLoadState) : EMPTY,
        ),
        takeUntilDestroyed(),
      )
      .subscribe((state) => this.progress.set(state));
  }
}
