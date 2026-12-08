import { Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, map, Observable, of, startWith } from 'rxjs';

/** State of data loaded from the backend: still loading, loaded, or failed. */
export interface LoadState<T> {
  loading: boolean;
  data: T | null;
  error: HttpErrorResponse | null;
}

export const LOADING: LoadState<never> = { loading: true, data: null, error: null };

/** Turns a backend call into a `LoadState` (loading → data or error). Use as an observable pipe. */
export const toLoadState = <T>(source: Observable<T>): Observable<LoadState<T>> =>
  source.pipe(
    map((data) => ({ loading: false, data, error: null })),
    catchError((error: HttpErrorResponse) => of({ loading: false, data: null, error })),
    startWith(LOADING),
  );

/**
 * Starts a backend call and gives its `LoadState` as a signal.
 * Call it in an injection context (e.g. a field initializer of a component).
 */
export const loadSignal = <T>(source: Observable<T>): Signal<LoadState<T>> =>
  toSignal(toLoadState(source), { requireSync: true });
