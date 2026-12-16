import {Component, input} from '@angular/core';

@Component({
  imports: [],
  selector: 'app-profile-details',
  styleUrl: './profile-details.scss',
  templateUrl: './profile-details.html',
})
export class ProfileDetails {
  readonly displayName = input.required<string>();
  readonly email = input('');
  readonly role = input.required<string>();
}
