import { Component, computed, input } from '@angular/core';

/** A Winx transformation, earned by finishing a share of a course. */
export interface Transformation {
  name: string;
  /** The lowest share of the course (0 to 100) that earns it. */
  from: number;
  icon: string;
}

/** From weakest to strongest. Below 25% a student has their basic Winx form. */
export const TRANSFORMATIONS: readonly Transformation[] = [
  { name: 'Winx', from: 0, icon: 'bi-stars' },
  { name: 'Charmix', from: 25, icon: 'bi-gem' },
  { name: 'Enchantix', from: 50, icon: 'bi-magic' },
  { name: 'Believix', from: 100, icon: 'bi-trophy' },
];

/** The transformation for a count of done codelabs; null when the course has no codelabs yet. */
export const transformationFor = (done: number, total: number): Transformation | null => {
  if (total === 0) return null;
  const percent = Math.floor((done / total) * 100);
  return [...TRANSFORMATIONS].reverse().find((level) => percent >= level.from) ?? null;
};

/**
 * A small badge with the Winx transformation a student reached in a course:
 * Charmix at 25%, Enchantix at 50% and Believix when everything is done.
 */
@Component({
  selector: 'app-transformation-badge',
  template: `
    @if (level(); as level) {
      <span
        class="transformation-badge"
        [class]="'transformation-badge--' + level.name.toLowerCase()"
        [attr.title]="'Transformation: ' + level.name"
      >
        <i class="bi" [class]="level.icon" aria-hidden="true"></i>
        <span class="visually-hidden">Transformation: </span>{{ level.name }}
      </span>
    }
  `,
  styleUrl: './transformation-badge.scss',
})
export class TransformationBadge {
  readonly done = input.required<number>();
  readonly total = input.required<number>();

  protected readonly level = computed(() => transformationFor(this.done(), this.total()));
}
