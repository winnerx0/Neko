import { err, ok, type Result } from 'neverthrow';

import { createAppError, type AppError } from '../../core/result';
import type { RateLimiter } from './rateLimiter';

export type FetchLike = (
  input: string,
  init?: RequestInit,
) => Promise<{
  ok: boolean;
  status: number;
  statusText: string;
  json(): Promise<unknown>;
  text(): Promise<string>;
}>;

export interface HttpClientOptions {
  readonly baseUrl: string;
  readonly defaultHeaders?: Record<string, string>;
  readonly rateLimiter?: RateLimiter;
  readonly timeoutMs?: number;
  readonly fetchImpl?: FetchLike;
}

export type QueryParamValue =
  | string
  | number
  | boolean
  | readonly (string | number | boolean)[]
  | undefined;

export interface RequestOptions {
  readonly query?: Record<string, QueryParamValue>;
  readonly headers?: Record<string, string>;
  readonly signal?: AbortSignal;
}

export interface HttpClient {
  getJson<T>(
    path: string,
    options?: RequestOptions,
  ): Promise<Result<T, AppError>>;
}

export function buildUrl(
  baseUrl: string,
  path: string,
  query?: Record<string, QueryParamValue>,
): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  const fullPath =
    path.startsWith('http://') || path.startsWith('https://')
      ? path
      : `${normalizedBase}${path.startsWith('/') ? path : `/${path}`}`;

  if (!query) {
    return fullPath;
  }

  const pairs: string[] = [];
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined) {
      continue;
    }
    if (Array.isArray(value)) {
      for (const item of value) {
        pairs.push(
          `${encodeURIComponent(key)}=${encodeURIComponent(String(item))}`,
        );
      }
    } else {
      pairs.push(
        `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`,
      );
    }
  }

  if (pairs.length === 0) {
    return fullPath;
  }

  const separator = fullPath.includes('?') ? '&' : '?';
  return `${fullPath}${separator}${pairs.join('&')}`;
}

export function createHttpClient(options: HttpClientOptions): HttpClient {
  const fetchImpl = options.fetchImpl ?? (globalThis.fetch as FetchLike);
  const timeoutMs = options.timeoutMs ?? 30_000;

  return {
    async getJson<T>(
      path: string,
      requestOptions?: RequestOptions,
    ): Promise<Result<T, AppError>> {
      const controller = new AbortController();
      let timedOut = false;
      const timer = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, timeoutMs);

      const externalSignal = requestOptions?.signal;
      const onExternalAbort = () => controller.abort();
      if (externalSignal) {
        if (externalSignal.aborted) {
          clearTimeout(timer);
          return err(createAppError('cancelled', 'Request cancelled'));
        }
        externalSignal.addEventListener('abort', onExternalAbort, {
          once: true,
        });
      }

      try {
        if (options.rateLimiter) {
          await options.rateLimiter.acquire(controller.signal);
        }

        const url = buildUrl(options.baseUrl, path, requestOptions?.query);
        const response = await fetchImpl(url, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            ...options.defaultHeaders,
            ...requestOptions?.headers,
          },
          signal: controller.signal,
        });

        if (!response.ok) {
          const kind =
            response.status === 401 || response.status === 403
              ? 'auth'
              : response.status === 429
              ? 'rate_limit'
              : 'http';
          return err(
            createAppError(
              kind,
              `HTTP ${response.status} ${response.statusText}`.trim(),
              { statusCode: response.status },
            ),
          );
        }

        try {
          const data = (await response.json()) as T;
          return ok(data);
        } catch (cause) {
          return err(
            createAppError('parse', 'Failed to parse JSON response', { cause }),
          );
        }
      } catch (cause) {
        if (externalSignal?.aborted) {
          return err(
            createAppError('cancelled', 'Request cancelled', { cause }),
          );
        }
        if (timedOut) {
          return err(createAppError('network', 'Request timed out', { cause }));
        }
        return err(
          createAppError('network', 'Network request failed', { cause }),
        );
      } finally {
        clearTimeout(timer);
        externalSignal?.removeEventListener('abort', onExternalAbort);
      }
    },
  };
}
