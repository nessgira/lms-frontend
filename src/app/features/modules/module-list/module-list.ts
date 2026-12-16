import { Skeleton } from '../../../shared/components/skeleton/skeleton';
import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { ModuleService } from '../module.service';
import { CourseService } from '../../courses/course.service';
import { LOADING, loadSignal, toLoadState } from '../../../shared/data/load-state';
import { ErrorMessage } from '../../../shared/components/error-message/error-message';

/**
 * All modules (coaches only), with a filter on the name and on the course they are linked to.
 * Opened from the "see all" card on the dashboard.
 */
@Component({
  selector: 'app-module-list',
  imports: [Skeleton, RouterLink, ErrorMessage],
  templateUrl: './module-list.html',
  styleUrl: '../../../shared/styles/overview-page.scss',
})
export class ModuleList {
  private readonly moduleService = inject(ModuleService);

  protected readonly search = signal('');
  /** '' = all modules, also the ones not linked to any course. */
  protected readonly courseId = signal('');

  protected readonly courses = loadSignal(inject(CourseService).getCourses());

  // A module can be in several courses (domain-rules §3), so the course filter asks the backend
  // for the modules of that course instead of filtering on a field of the module.
  protected readonly state = toSignal(
    toObservable(this.courseId).pipe(
      switchMap((courseId) =>
        toLoadState(
          courseId
            ? this.moduleService.getModulesForCourse(courseId)
            : this.moduleService.getModules(),
        ),
      ),
    ),
    { initialValue: LOADING },
  );

  protected readonly modules = computed(() => {
    const search = this.search().trim().toLowerCase();
    return (this.state().data ?? []).filter((m) => m.name.toLowerCase().includes(search));
  });

  protected readonly filtered = computed(() => !!this.search().trim() || !!this.courseId());
}
