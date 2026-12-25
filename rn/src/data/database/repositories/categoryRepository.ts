import { err, ok, type Result } from 'neverthrow';

import { createAppError, type AppError } from '../../../core/result';
import type { SqlExecutor } from '../client';

export interface CategoryRecord {
  readonly id: number;
  readonly name: string;
  readonly order: number;
  readonly flags: number;
  readonly mangaOrder: string;
}

interface RawCategoryRow {
  id: number;
  name: string;
  sort: number;
  flags: number;
  manga_order: string;
}

function mapCategoryRow(row: RawCategoryRow): CategoryRecord {
  return {
    id: row.id,
    name: row.name,
    order: row.sort,
    flags: row.flags,
    mangaOrder: row.manga_order,
  };
}

export interface CategoryRepository {
  getAll(): Promise<Result<readonly CategoryRecord[], AppError>>;
  insert(
    name: string,
    order: number,
    flags?: number,
  ): Promise<Result<number, AppError>>;
  deleteById(id: number): Promise<Result<void, AppError>>;
}

export function createCategoryRepository(db: SqlExecutor): CategoryRepository {
  return {
    async getAll() {
      try {
        const res = await db.execute<RawCategoryRow>(
          'SELECT * FROM categories ORDER BY sort ASC',
        );
        return ok(res.rows.map(mapCategoryRow));
      } catch (cause) {
        return err(
          createAppError('database', 'Failed to list categories', { cause }),
        );
      }
    },

    async insert(name, order, flags = 0) {
      try {
        const res = await db.execute(
          'INSERT INTO categories (name, sort, flags, manga_order) VALUES (?, ?, ?, ?)',
          [name, order, flags, ''],
        );
        return ok(res.insertId ?? 0);
      } catch (cause) {
        return err(
          createAppError('database', `Failed to insert category ${name}`, {
            cause,
          }),
        );
      }
    },

    async deleteById(id) {
      try {
        await db.execute('DELETE FROM categories WHERE id = ?', [id]);
        return ok(undefined);
      } catch (cause) {
        return err(
          createAppError('database', `Failed to delete category ${id}`, {
            cause,
          }),
        );
      }
    },
  };
}
