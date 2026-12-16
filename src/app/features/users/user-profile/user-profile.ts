import { Skeleton } from '../../../shared/components/skeleton/skeleton';
import { Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { UserService } from '../user.service';
import { LOADING, toLoadState } from '../../../shared/data/load-state';
import { ErrorMessage } from '../../../shared/components/error-message/error-message';

/** A student's profile, opened by a coach from the class overview (/users/:userId). */
@Component({
  selector: 'app-user-profile',
  imports: [Skeleton, ErrorMessage],
  templateUrl: './user-profile.html',
  styleUrl: './user-profile.scss',
})
export class UserProfile {
  private readonly userService = inject(UserService);

  /** Filled from the route parameter `:userId`. */
  readonly userId = input.required<string>();

  protected readonly state = toSignal(
    toObservable(this.userId).pipe(
      switchMap((userId) => this.userService.getUser(userId).pipe(toLoadState)),
    ),
    { initialValue: LOADING },
  );

  protected readonly roleLabel = computed(() => this.state().data?.role.toLowerCase() ?? '');
}
