import { NavigationError } from '@angular/router';

/** Key in sessionStorage: set while we reload once for a stale chunk, so we never loop. */
export const STALE_CHUNK_RELOAD_KEY = 'lms-stale-chunk-reload';

/**
 * True when a lazy route could not load its code. That happens when a new version is deployed
 * while the old one is still open (or cached): the old main.js asks for chunk files that no
 * longer exist on the server.
 */
export const isStaleChunkError = (error: unknown): boolean =>
  /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(
    String((error as { message?: string } | null)?.message ?? error),
  );

/**
 * Router navigation error handler: on a stale chunk, loads the page the user wanted again from the
 * server, which brings in the new version. Only once per tab session, so a real outage shows the
 * error instead of reloading forever.
 */
export const reloadOnStaleChunk =
  (storage: Storage = sessionStorage, reload: (url: string) => void = reloadAt) =>
  (event: NavigationError): void => {
    if (!isStaleChunkError(event.error)) return;
    if (storage.getItem(STALE_CHUNK_RELOAD_KEY)) return;

    storage.setItem(STALE_CHUNK_RELOAD_KEY, '1');
    reload(new URL(event.url.replace(/^\//, ''), document.baseURI).href);
  };

/**
 * Puts the wanted URL in the address bar, then reloads: a reload asks the server whether index.html
 * changed, where a plain navigation could take the old one from the browser cache.
 */
const reloadAt = (url: string): void => {
  history.replaceState(history.state, '', url);
  location.reload();
};

/** After a successful start the flag is cleared, so a later deploy can reload again. */
export const clearStaleChunkFlag = (storage: Storage = sessionStorage): void =>
  storage.removeItem(STALE_CHUNK_RELOAD_KEY);
