import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { CourseService } from '../courses/course.service';
import { Course } from '../courses/course.model';
import { ErrorMessage } from '../../shared/components/error-message/error-message';
import { logBuildStats } from '@angular/build/src/tools/esbuild/utils';

/** Main dashboard of a coach: the list of courses, and the way to create a new one. */
@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, ErrorMessage],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private readonly courseService = inject(CourseService);

  protected readonly courses = signal<Course[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<HttpErrorResponse | null>(null);

  ngOnInit(): void {
    this.courseService.getCourses().subscribe({
      next: (courses) => {
        this.courses.set(courses);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(error);
        this.loading.set(false);
      },
    });
  }

  protected readonly logBuildStats = logBuildStats;
  protected readonly console = console;
}
