import { Skeleton } from '../skeleton/skeleton';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ErrorMessage } from '../error-message/error-message';
import { LoadState } from '../../data/load-state';

/** One card in an overview row. Without `link` the card is not clickable. */
export interface OverviewItem {
  id: string;
  name: string;
  link?: string | unknown[] | null;
}

/**
 * A row on the dashboard: a few items of one kind (classes, courses, ...) and a last card
 * that opens the page with all of them.
 *
 * Without `state` the row says the feature is not available yet (`unavailableText`).
 */
@Component({
  selector: 'app-overview-row',
  imports: [Skeleton, RouterLink, ErrorMessage],
  templateUrl: './overview-row.html',
  styleUrl: './overview-row.scss',
})
export class OverviewRow {
  /** Plural name, e.g. 'courses'; used in the title and the messages. */
  readonly title = input.required<string>();
  /** Bootstrap icon class for the cards, e.g. 'bi-journal-code'. */
  readonly icon = input.required<string>();
  readonly state = input<LoadState<OverviewItem[]> | null>(null);
  /** How many items the row shows before the "see all" card. */
  readonly max = input(4);
  /** Page with all items; without it there is no "see all" card. */
  readonly seeAllLink = input<string | null>(null);
  readonly emptyText = input<string | null>(null);
  readonly unavailableText = input('Not available yet.');

  protected readonly items = computed(() => (this.state()?.data ?? []).slice(0, this.max()));
  protected readonly total = computed(() => this.state()?.data?.length ?? 0);
}
