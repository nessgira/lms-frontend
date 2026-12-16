import {Component, inject, input, signal} from '@angular/core';
import {UserService} from '../../users/user.service';
import {LOADING, LoadState, toLoadState} from '../../../shared/data/load-state';
import {User} from '../../users/user.model';
import {takeUntilDestroyed, toObservable} from '@angular/core/rxjs-interop';
import {switchMap} from 'rxjs';
import {ErrorMessage} from '../../../shared/components/error-message/error-message';
import {ProfileDetails} from '../profile-details/profile-details';
import {LowerCasePipe} from '@angular/common';
import {RouterLink} from '@angular/router';

@Component({
  imports: [
    ErrorMessage,
    ProfileDetails,
    LowerCasePipe,
    RouterLink
  ],
  selector: 'app-student-profile',
  styleUrl: './student-profile.scss',
  templateUrl: './student-profile.html',
})
export class StudentProfile {
  private readonly userService = inject(UserService);

  readonly studentId = input.required<string>();

  readonly fromClass = input<string>();

  protected readonly state = signal<LoadState<User>>(LOADING);

  constructor() {
    toObservable(this.studentId)
      .pipe(
        switchMap((id) => this.userService.getUser(id).pipe(toLoadState)),
        takeUntilDestroyed(),
      )
      .subscribe((state) => this.state.set(state));
  }
}
