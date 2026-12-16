import { NavigationError } from '@angular/router';
import {
  clearStaleChunkFlag,
  isStaleChunkError,
  reloadOnStaleChunk,
  STALE_CHUNK_RELOAD_KEY,
} from './stale-chunk';

describe('reloadOnStaleChunk', () => {
  const staleError = new TypeError(
    'Failed to fetch dynamically imported module: https://example.test/lms-frontend/chunk-AB.js',
  );
  const navigationError = (error: unknown) => new NavigationError(1, '/my-classes', error);

  beforeEach(() => sessionStorage.clear());

  it('recognises the errors browsers give for a missing chunk', () => {
    expect(isStaleChunkError(staleError)).toBe(true);
    expect(isStaleChunkError(new TypeError('Importing a module script failed.'))).toBe(true);
    expect(isStaleChunkError(new Error('Something else'))).toBe(false);
    expect(isStaleChunkError(null)).toBe(false);
  });

  it('reloads the page the user wanted, once', () => {
    const reload = vi.fn();
    const handle = reloadOnStaleChunk(sessionStorage, reload);

    handle(navigationError(staleError));
    handle(navigationError(staleError));

    expect(reload).toHaveBeenCalledTimes(1);
    expect(reload.mock.calls[0][0]).toMatch(/\/my-classes$/);
    expect(sessionStorage.getItem(STALE_CHUNK_RELOAD_KEY)).toBe('1');
  });

  it('leaves other navigation errors alone', () => {
    const reload = vi.fn();
    reloadOnStaleChunk(sessionStorage, reload)(navigationError(new Error('Guard failed')));
    expect(reload).not.toHaveBeenCalled();
  });

  it('can reload again after the flag was cleared', () => {
    const reload = vi.fn();
    const handle = reloadOnStaleChunk(sessionStorage, reload);
    handle(navigationError(staleError));
    clearStaleChunkFlag();
    handle(navigationError(staleError));
    expect(reload).toHaveBeenCalledTimes(2);
  });
});
