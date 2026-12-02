import { createInterceptorCondition, IncludeBearerTokenCondition } from 'keycloak-angular';

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Matches requests to our own backend: absolute urls under `apiUrl`,
 * and relative `/api/...` urls (sent to the backend through the dev-server proxy).
 */
export const backendUrlPattern = (apiUrl: string): RegExp => {
  const base = escapeRegExp(apiUrl.replace(/\/+$/, ''));
  return new RegExp(`^(${base}|/api)([/?#].*)?$`, 'i');
};

/** Only requests to our backend get the `Authorization: Bearer <token>` header, never third parties. */
export const backendBearerCondition = (apiUrl: string) =>
  createInterceptorCondition<IncludeBearerTokenCondition>({
    urlPattern: backendUrlPattern(apiUrl),
    bearerPrefix: 'Bearer',
  });
