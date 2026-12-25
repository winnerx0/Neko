import { err, ok, type Result } from 'neverthrow';

import { createAppError, type AppError } from '../../../core/result';
import type { SecureStore } from '../../preferences/store';
import { MdConstants } from './constants';

export const MANGADEX_TOKEN_KEYS = {
  accessToken: 'mangadex_access_token',
  refreshToken: 'mangadex_refresh_token',
  expiresAt: 'mangadex_token_expires_at',
  unexpectedLogout: 'mangadex_unexpected_logout',
} as const;

export interface TokenResponse {
  readonly access_token: string;
  readonly refresh_token: string;
  readonly expires_in: number;
}

export interface MangaDexAuthConfig {
  readonly clientId: string;
  readonly redirectUri: string;
  readonly onRefreshToken: (
    refreshToken: string,
  ) => Promise<Result<TokenResponse, AppError>>;
}

export function buildMangaDexAuthUrl(
  codeChallenge: string,
  redirectUri: string,
  clientId: string = 'neko',
): string {
  const params = [
    `client_id=${encodeURIComponent(clientId)}`,
    'response_type=code',
    `redirect_uri=${encodeURIComponent(redirectUri)}`,
    `code_challenge=${encodeURIComponent(codeChallenge)}`,
    'code_challenge_method=S256',
  ].join('&');
  return `${MdConstants.api.baseAuthUrl}${MdConstants.api.login}?${params}`;
}

export interface MangaDexAuthManager {
  getAccessToken(): Promise<Result<string | null, AppError>>;
  saveSession(
    tokens: TokenResponse,
    nowMs?: number,
  ): Promise<Result<void, AppError>>;
  clearSession(unexpected?: boolean): Promise<Result<void, AppError>>;
  refreshIfNeeded(
    forceRefresh?: boolean,
    nowMs?: number,
  ): Promise<Result<string | null, AppError>>;
  consumeUnexpectedLogout(): Promise<boolean>;
}

/**
 * Single-flight OAuth token manager matching MangaDexTokenAuthenticator.kt.
 * Concurrent callers share one in-flight refresh promise.
 */
export function createMangaDexAuthManager(
  secureStore: SecureStore,
  config: MangaDexAuthConfig,
): MangaDexAuthManager {
  let inflightRefresh: Promise<Result<string | null, AppError>> | null = null;

  const saveSession = async (
    tokens: TokenResponse,
    nowMs: number = Date.now(),
  ): Promise<Result<void, AppError>> => {
    const expiresAt = String(nowMs + tokens.expires_in * 1000);
    const a = await secureStore.setSecret(
      MANGADEX_TOKEN_KEYS.accessToken,
      tokens.access_token,
    );
    if (a.isErr()) {
      return a;
    }
    const b = await secureStore.setSecret(
      MANGADEX_TOKEN_KEYS.refreshToken,
      tokens.refresh_token,
    );
    if (b.isErr()) {
      return b;
    }
    return secureStore.setSecret(MANGADEX_TOKEN_KEYS.expiresAt, expiresAt);
  };

  const clearSession = async (
    unexpected: boolean = false,
  ): Promise<Result<void, AppError>> => {
    await secureStore.deleteSecret(MANGADEX_TOKEN_KEYS.accessToken);
    await secureStore.deleteSecret(MANGADEX_TOKEN_KEYS.refreshToken);
    await secureStore.deleteSecret(MANGADEX_TOKEN_KEYS.expiresAt);
    if (unexpected) {
      await secureStore.setSecret(MANGADEX_TOKEN_KEYS.unexpectedLogout, '1');
    }
    return ok(undefined);
  };

  const runRefresh = async (
    forceRefresh: boolean,
    nowMs: number,
  ): Promise<Result<string | null, AppError>> => {
    const [accessRes, refreshRes, expRes] = await Promise.all([
      secureStore.getSecret(MANGADEX_TOKEN_KEYS.accessToken),
      secureStore.getSecret(MANGADEX_TOKEN_KEYS.refreshToken),
      secureStore.getSecret(MANGADEX_TOKEN_KEYS.expiresAt),
    ]);

    if (refreshRes.isErr()) {
      return err(refreshRes.error);
    }

    const refreshToken = refreshRes.value;
    if (!refreshToken) {
      return ok(null);
    }

    const accessToken = accessRes.isOk() ? accessRes.value : null;
    const expiresAt = expRes.isOk() && expRes.value ? Number(expRes.value) : 0;
    const isFresh =
      !forceRefresh && accessToken !== null && expiresAt - nowMs > 30_000;

    if (isFresh) {
      return ok(accessToken);
    }

    const refreshed = await config.onRefreshToken(refreshToken);
    if (refreshed.isErr()) {
      if (refreshed.error.kind === 'auth') {
        await clearSession(true);
        return err(
          createAppError('auth', 'Session expired. Please sign in again.', {
            cause: refreshed.error,
          }),
        );
      }
      return err(refreshed.error);
    }

    const saved = await saveSession(refreshed.value, nowMs);
    if (saved.isErr()) {
      return err(saved.error);
    }
    return ok(refreshed.value.access_token);
  };

  return {
    getAccessToken: () =>
      secureStore.getSecret(MANGADEX_TOKEN_KEYS.accessToken),
    saveSession,
    clearSession,
    refreshIfNeeded(forceRefresh = false, nowMs = Date.now()) {
      if (inflightRefresh) {
        return inflightRefresh;
      }
      inflightRefresh = runRefresh(forceRefresh, nowMs).finally(() => {
        inflightRefresh = null;
      });
      return inflightRefresh;
    },
    async consumeUnexpectedLogout() {
      const res = await secureStore.getSecret(
        MANGADEX_TOKEN_KEYS.unexpectedLogout,
      );
      if (res.isOk() && res.value === '1') {
        await secureStore.deleteSecret(MANGADEX_TOKEN_KEYS.unexpectedLogout);
        return true;
      }
      return false;
    },
  };
}
