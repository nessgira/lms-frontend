import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { MyClasses } from '../../classes/my-classes/my-classes';
import {ProfileDetails} from '../profile-details/profile-details';

@Component({
  selector: 'app-profile',
  imports: [RouterLink, MyClasses, ProfileDetails],
  styleUrl: './profile.scss',
  templateUrl: './profile.html',
})
export class Profile {
  protected readonly auth = inject(AuthService);
}
