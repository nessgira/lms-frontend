import { Component, computed, input } from '@angular/core';

/**
 * A shimmering placeholder in the shape of the content that is loading, instead of plain
 * "Loading…" text. Screen readers still hear the label, through a hidden status message.
 */
@Component({
  selector: 'app-skeleton',
  template: `
    <span class="visually-hidden" role="status">{{ label() }}</span>
    <div class="skeleton" [class]="'skeleton--' + shape()" aria-hidden="true">
      @for (row of rowList(); track row) {
        <div class="skeleton__item">
          @if (shape() !== 'text') {
            <span class="skeleton__bone skeleton__bone--icon"></span>
          }
          <span class="skeleton__lines">
            <span class="skeleton__bone skeleton__bone--title"></span>
            <span class="skeleton__bone skeleton__bone--line"></span>
          </span>
        </div>
      }
    </div>
  `,
  styleUrl: './skeleton.scss',
})
export class Skeleton {
  /** What is loading, for screen readers, e.g. 'Loading courses…'. */
  readonly label = input.required<string>();
  /** list: rows of cards; cards: a grid of cards; text: lines of a page. */
  readonly shape = input<'list' | 'cards' | 'text'>('list');
  readonly rows = input(3);

  protected readonly rowList = computed(() => Array.from({ length: this.rows() }, (_, i) => i));
}
