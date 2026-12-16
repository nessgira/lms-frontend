import { Component, input, output, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ErrorMessage } from '../error-message/error-message';

/**
 * A small button that removes a child from its parent, e.g. a module from a course. The child itself
 * is never deleted. Asks for a second click first, so a misclick removes nothing.
 */
@Component({
  selector: 'app-unlink-button',
  imports: [ErrorMessage],
  template: `
    @if (confirming()) {
      <span class="unlink" role="group" [attr.aria-label]="'Remove ' + name() + '?'">
        <button
          type="button"
          class="btn btn-sm btn-danger unlink__confirm"
          [disabled]="removing()"
          (click)="remove()"
        >
          Remove from {{ parent() }}
        </button>
        <button
          type="button"
          class="btn btn-sm btn-outline-secondary unlink__cancel"
          [disabled]="removing()"
          (click)="confirming.set(false)"
        >
          Cancel
        </button>
      </span>
    } @else {
      <button
        type="button"
        class="btn btn-sm btn-outline-secondary unlink__start"
        [attr.aria-label]="'Remove ' + name() + ' from this ' + parent()"
        [title]="'Remove ' + name() + ' from this ' + parent()"
        (click)="confirming.set(true)"
      >
        <i class="bi bi-x-lg" aria-hidden="true"></i>
      </button>
    }
    <app-error-message [httpError]="error()" />
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 0.25rem;
    }
    .unlink {
      display: inline-flex;
      gap: 0.35rem;
    }
  `,
})
export class UnlinkButton {
  /** The name of the child, e.g. the module name. */
  readonly name = input.required<string>();
  /** What it is removed from, e.g. 'course'. */
  readonly parent = input.required<string>();
  /** Removes the child from its parent on the backend. */
  readonly unlink = input.required<() => Observable<unknown>>();
  readonly removed = output<void>();

  protected readonly confirming = signal(false);
  protected readonly removing = signal(false);
  protected readonly error = signal<HttpErrorResponse | null>(null);

  protected remove(): void {
    this.removing.set(true);
    this.error.set(null);
    this.unlink()().subscribe({
      next: () => {
        this.removing.set(false);
        this.confirming.set(false);
        this.removed.emit();
      },
      error: (error: HttpErrorResponse) => {
        this.removing.set(false);
        this.error.set(error);
      },
    });
  }
}
