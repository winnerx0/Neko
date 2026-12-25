export type AppErrorKind =
  | 'network'
  | 'http'
  | 'auth'
  | 'rate_limit'
  | 'database'
  | 'parse'
  | 'storage'
  | 'cancelled'
  | 'unknown';

export interface AppError {
  readonly kind: AppErrorKind;
  readonly message: string;
  readonly statusCode?: number;
  readonly cause?: unknown;
}

export function createAppError(
  kind: AppErrorKind,
  message: string,
  options?: { statusCode?: number; cause?: unknown },
): AppError {
  return {
    kind,
    message,
    ...(options?.statusCode !== undefined
      ? { statusCode: options.statusCode }
      : {}),
    ...(options?.cause !== undefined ? { cause: options.cause } : {}),
  };
}
