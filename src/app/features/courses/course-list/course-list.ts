import { Skeleton } from '../../../shared/components/skeleton/skeleton';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CourseService } from '../course.service';
import { AuthService } from '../../../core/auth/auth.service';
import { loadSignal } from '../../../shared/data/load-state';
import { ErrorMessage } from '../../../shared/components/error-message/error-message';

/** All courses, with a filter on the name. Opened from the "see all" card on the dashboard. */
@Component({
  selector: 'app-course-list',
  imports: [Skeleton, RouterLink, ErrorMessage],
  templateUrl: './course-list.html',
  styleUrl: '../../../shared/styles/overview-page.scss',
})
export class CourseList {
  protected readonly auth = inject(AuthService);
  protected readonly state = loadSignal(inject(CourseService).getCourses());
  protected readonly search = signal('');

  protected readonly courses = computed(() => {
    const search = this.search().trim().toLowerCase();
    return (this.state().data ?? []).filter((c) => c.name.toLowerCase().includes(search));
  });
}
