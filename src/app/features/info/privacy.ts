import { Component } from '@angular/core';

/** Basic privacy information, linked from the footer. */
@Component({
  selector: 'app-privacy',
  styleUrl: './info-page.scss',
  template: `
    <h1>Privacy</h1>
    <p class="info-page__lead">What the Switchfully LMS stores about you, and why.</p>

    <section class="card-lms">
      <h2>What we store</h2>
      <ul>
        <li>Your name and email address, so coaches and classmates know who you are.</li>
        <li>Your role (student or coach) and the classes you are in.</li>
        <li>The status you set on each codelab, to show your progress.</li>
        <li>The posts and replies you write in codelab discussions.</li>
      </ul>
    </section>

    <section class="card-lms">
      <h2>Who can see it</h2>
      <p>
        Coaches and students of your class see your name and email address. Only the coaches of your
        class see your progress. Your discussion posts are visible to your class.
      </p>
    </section>

    <section class="card-lms">
      <h2>Logging in</h2>
      <p>
        Your password is handled by our login service (Keycloak). The LMS itself never sees or
        stores it. You can change your name, email and password from your profile.
      </p>
    </section>

    <section class="card-lms">
      <h2>Questions</h2>
      <p>Ask your coach if you want to know more, or want your data changed or removed.</p>
    </section>
  `,
})
export class Privacy {}
