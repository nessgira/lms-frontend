import { Component } from '@angular/core';

/** Basic help page, linked from the footer. */
@Component({
  selector: 'app-help',
  styleUrl: './info-page.scss',
  template: `
    <h1>Help</h1>
    <p class="info-page__lead">How to get started with the Switchfully LMS.</p>

    <section class="card-lms">
      <h2>For students</h2>
      <ul>
        <li>Open <strong>My Class(es)</strong> and join your class. The class teaches a course.</li>
        <li>Follow the course module by module, down to each codelab.</li>
        <li>Set the status of a codelab as you work on it; Done counts as progress.</li>
        <li>Ask questions in the discussion under each codelab.</li>
      </ul>
    </section>

    <section class="card-lms">
      <h2>For coaches</h2>
      <ul>
        <li>Create classes, courses, modules, submodules and codelabs from the dashboard.</li>
        <li>Reuse content: "Add existing" links an item you already made to a parent.</li>
        <li>Open a class to see its students and how far each of them is.</li>
      </ul>
    </section>

    <section class="card-lms">
      <h2>Account</h2>
      <p>
        Change your name, email or password from your profile. Forgot your password? Use "Forgot
        password" on the login page.
      </p>
    </section>

    <section class="card-lms">
      <h2>Still stuck?</h2>
      <p>Ask your coach.</p>
    </section>
  `,
})
export class Help {}
