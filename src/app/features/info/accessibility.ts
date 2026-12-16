import { Component } from '@angular/core';

/** Basic accessibility statement, linked from the footer. */
@Component({
  selector: 'app-accessibility',
  styleUrl: './info-page.scss',
  template: `
    <h1>Accessibility</h1>
    <p class="info-page__lead">We want the LMS to work for everyone.</p>

    <section class="card-lms">
      <h2>What we do</h2>
      <ul>
        <li>Every page works with the keyboard; a "Skip to main content" link comes first.</li>
        <li>
          Text and buttons follow the WCAG 2.1 AA contrast guidelines, in light and dark mode.
        </li>
        <li>Icons that carry no meaning are hidden from screen readers; buttons have labels.</li>
        <li>
          Animations stop when your device asks for reduced motion. The sparkle trail is off by
          default.
        </li>
      </ul>
    </section>

    <section class="card-lms">
      <h2>Settings you can change</h2>
      <ul>
        <li>Light or dark mode: the sun / moon button in the header.</li>
        <li>Sparkle trail: the stars button in the header.</li>
      </ul>
    </section>

    <section class="card-lms">
      <h2>Found a problem?</h2>
      <p>Tell your coach what did not work and on which page, so we can fix it.</p>
    </section>
  `,
})
export class Accessibility {}
