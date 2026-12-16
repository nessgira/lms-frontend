import { Skeleton } from '../../../shared/components/skeleton/skeleton';
import { Component, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { EMPTY, map, of, switchMap } from 'rxjs';
import { ClassesService } from '../classes.service';
import { LOADING, LoadState, loadSignal, toLoadState } from '../../../shared/data/load-state';
import { ClassGroupOverview, ClassMember, StudentProgress } from '../classes.model';
import { ErrorMessage } from '../../../shared/components/error-message/error-message';
import { AuthService } from '../../../core/auth/auth.service';
import { ProgressBar } from '../../../shared/components/progress-bar/progress-bar';
import { CourseService } from '../../courses/course.service';
import { TransformationBadge } from '../../../shared/components/transformation-badge/transformation-badge';

/** How a coach orders the students: by name, or by progress with the furthest student first. */
export type RosterSort = 'name' | 'progress';

@Component({
  imports: [Skeleton, ErrorMessage, RouterLink, ProgressBar, TransformationBadge],
  selector: 'app-class-overview',
  styleUrl: './class-overview.scss',
  templateUrl: './class-overview.html',
})
export class ClassOverview {
  private readonly classesService = inject(ClassesService);
  private readonly courseService = inject(CourseService);

  readonly classId = input.required<string>();

  /** Coaches can open a student's profile, see progress and link a course. */
  protected readonly isCoach = inject(AuthService).isCoach;

  protected readonly state = signal<LoadState<ClassGroupOverview>>(LOADING);

  /** The course of this class, if any: the class overview has no course, the user's classes do. */
  protected readonly courseId = signal<string | null>(null);

  /** Coaches only: every course, to link one to the class. */
  protected readonly courses = loadSignal(
    this.isCoach() ? this.courseService.getCourses() : of([]),
  );
  protected readonly courseName = computed(() => {
    const id = this.courseId();
    return (this.courses().data ?? []).find((course) => course.id === id)?.name ?? null;
  });
  protected readonly selectedCourseId = signal('');
  protected readonly linking = signal(false);
  protected readonly linkError = signal<HttpErrorResponse | null>(null);
  protected readonly linked = signal(false);

  /** Coaches only: how far every student is in the course of the class. */
  protected readonly progress = signal<LoadState<StudentProgress[]> | null>(null);
  private readonly progressReload = signal(0);
  protected readonly progressOf = computed(() => {
    const byStudent = new Map((this.progress()?.data ?? []).map((p) => [p.studentId, p]));
    return (studentId: string) => byStudent.get(studentId) ?? null;
  });

  protected readonly sort = signal<RosterSort>('name');
  /** The students in the chosen order. By progress: highest share done first, then by name. */
  protected readonly students = computed<ClassMember[]>(() => {
    const students = [...(this.state().data?.students ?? [])];
    const byName = (a: ClassMember, b: ClassMember) => a.displayName.localeCompare(b.displayName);
    if (this.sort() === 'name') return students.sort(byName);

    const share = (student: ClassMember) => {
      const count = this.progressOf()(student.id);
      return count && count.total > 0 ? count.done / count.total : 0;
    };
    return students.sort((a, b) => share(b) - share(a) || byName(a, b));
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

    toObservable(computed(() => ({ classId: this.classId(), reload: this.progressReload() })))
      .pipe(
        switchMap(({ classId }) =>
          this.isCoach() ? this.classesService.getClassProgress(classId).pipe(toLoadState) : EMPTY,
        ),
        takeUntilDestroyed(),
      )
      .subscribe((state) => this.progress.set(state));
  }

  /** Links the chosen course to the class, then reloads the progress for that course. */
  protected linkCourse(): void {
    const courseId = this.selectedCourseId();
    if (!courseId || this.linking()) return;

    this.linking.set(true);
    this.linkError.set(null);
    this.linked.set(false);
    this.classesService.linkCourse(this.classId(), courseId).subscribe({
      next: () => {
        this.linking.set(false);
        this.linked.set(true);
        this.courseId.set(courseId);
        this.selectedCourseId.set('');
        this.progressReload.update((n) => n + 1);
      },
      error: (error: HttpErrorResponse) => {
        this.linking.set(false);
        this.linkError.set(error);
      },
    });
  }
}
