import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthDebug } from '../../core/auth/auth-debug';

@Component({
  imports: [RouterLink, AuthDebug],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home {}
