import { ok, err } from 'neverthrow';

import { AppConstants } from '../src/core/constants';
import { createServiceContainer } from '../src/core/di';
import { createLogger, type LogLevel } from '../src/core/logger';
import { createAppError } from '../src/core/result';
import { PreferenceKeys } from '../src/data/preferences/keys';

describe('core primitives', () => {
  test('createAppError omits undefined optional fields', () => {
    const error = createAppError('network', 'Request timed out');
    expect(error).toEqual({
      kind: 'network',
      message: 'Request timed out',
    });
    expect('statusCode' in error).toBe(false);
    expect('cause' in error).toBe(false);
  });

  test('neverthrow Result integrates with AppError', () => {
    const success = ok('manga-id');
    const failure = err(
      createAppError('http', 'Not Found', { statusCode: 404 }),
    );

    expect(success.isOk()).toBe(true);
    expect(failure.isErr()).toBe(true);
    expect(failure.isErr() ? failure.error.statusCode : undefined).toBe(404);
  });

  test('createLogger emits to registered sinks', () => {
    const entries: Array<{ level: LogLevel; message: string }> = [];
    const logger = createLogger([
      (level, message) => {
        entries.push({ level, message });
      },
    ]);

    logger.info('sync started');
    logger.error('sync failed', new Error('boom'));

    expect(entries).toEqual([
      { level: 'info', message: 'sync started' },
      { level: 'error', message: 'sync failed' },
    ]);
  });

  test('createServiceContainer allows test overrides', () => {
    const customLogger = createLogger();
    const container = createServiceContainer({ logger: customLogger });
    expect(container.logger).toBe(customLogger);
    expect(AppConstants.databaseSchemaVersion).toBe(46);
  });

  test('PreferenceKeys preserves shipped Android key names', () => {
    expect(PreferenceKeys.theme).toBe('pref_theme_key');
    expect(PreferenceKeys.trackToken(1)).toBe('track_token_1');
    expect(PreferenceKeys.sourceWafCookie(42)).toBe(
      'pref_source_waf_cookie_42',
    );
  });
});
