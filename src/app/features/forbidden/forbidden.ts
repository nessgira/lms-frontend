import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-forbidden',
  styles: `
    :host {
      display: block;
      max-width: 640px;
      margin: 0 auto;
      padding: 4rem 1rem;
      text-align: center;
    }
    h1 {
      font-size: 1.75rem;
      font-weight: 800;
    }
    p {
      color: var(--lms-text-muted);
    }
  `,
  template: `
    <h1>No access</h1>
    <p>You don't have the rights to view this page.</p>
    <a routerLink="/">Back to home</a>
  `,
})
export class Forbidden {}
