export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface Logger {
  debug(message: string, context?: Record<string, unknown>): void;
  info(message: string, context?: Record<string, unknown>): void;
  warn(message: string, context?: Record<string, unknown>): void;
  error(
    message: string,
    error?: unknown,
    context?: Record<string, unknown>,
  ): void;
}

export type LogSink = (
  level: LogLevel,
  message: string,
  error?: unknown,
  context?: Record<string, unknown>,
) => void;

export function createLogger(sinks: readonly LogSink[] = []): Logger {
  const emit = (
    level: LogLevel,
    message: string,
    error?: unknown,
    context?: Record<string, unknown>,
  ) => {
    for (const sink of sinks) {
      sink(level, message, error, context);
    }
  };

  return {
    debug: (message, context) => emit('debug', message, undefined, context),
    info: (message, context) => emit('info', message, undefined, context),
    warn: (message, context) => emit('warn', message, undefined, context),
    error: (message, error, context) => emit('error', message, error, context),
  };
}

export const noopLogger: Logger = createLogger();
