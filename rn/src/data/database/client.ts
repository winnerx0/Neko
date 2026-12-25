import { err, ok, type Result } from 'neverthrow';

import { AppConstants } from '../../core/constants';
import { createAppError, type AppError } from '../../core/result';
import { SCHEMA_V46_STATEMENTS } from './migrations';

export type SqlParam = string | number | boolean | null;

export interface QueryResult<Row = Record<string, unknown>> {
  readonly rows: readonly Row[];
  readonly rowsAffected: number;
  readonly insertId?: number;
}

export interface SqlExecutor {
  execute<Row = Record<string, unknown>>(
    sql: string,
    params?: readonly SqlParam[],
  ): Promise<QueryResult<Row>>;
  close(): void;
}

export async function initializeSchemaV46(
  executor: SqlExecutor,
): Promise<Result<void, AppError>> {
  try {
    for (const statement of SCHEMA_V46_STATEMENTS) {
      await executor.execute(statement);
    }
    return ok(undefined);
  } catch (cause) {
    return err(
      createAppError('database', 'Failed to initialize SQLite schema v46', {
        cause,
      }),
    );
  }
}

/**
 * Opens tachiyomi.db via @op-engineering/op-sqlite at runtime.
 * Imported lazily so Jest unit tests can run without native bindings.
 */
export function openOpSqliteExecutor(
  name: string = AppConstants.databaseName,
): SqlExecutor {
  const { open } = require('@op-engineering/op-sqlite') as {
    open: (options: { name: string }) => {
      execute: (
        query: string,
        params?: SqlParam[],
      ) => Promise<{
        rows?: Record<string, unknown>[];
        rowsAffected?: number;
        insertId?: number;
      }>;
      close: () => void;
    };
  };

  const db = open({ name });
  return {
    async execute<Row = Record<string, unknown>>(
      sql: string,
      params: readonly SqlParam[] = [],
    ): Promise<QueryResult<Row>> {
      const response = await db.execute(sql, [...params]);
      return {
        rows: (response.rows ?? []) as Row[],
        rowsAffected: response.rowsAffected ?? 0,
        ...(response.insertId !== undefined
          ? { insertId: response.insertId }
          : {}),
      };
    },
    close() {
      db.close();
    },
  };
}
