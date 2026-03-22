import type { D1Database } from '@cloudflare/workers-types';
import type { DBAdapter } from './adapter';

/**
 * Cloudflare D1 database adapter.
 */
export class D1Adapter implements DBAdapter {
  constructor(private readonly db: D1Database) {}

  async query<T = unknown>(sql: string, params?: unknown[]): Promise<T[]> {
    const stmt = params ? this.db.prepare(sql).bind(...params) : this.db.prepare(sql);
    const result = await stmt.all<T>();
    return result.results;
  }

  async execute(sql: string, params?: unknown[]) {
    const stmt = params ? this.db.prepare(sql).bind(...params) : this.db.prepare(sql);
    const result = await stmt.run();
    return {
      changes: result.meta.changes ?? 0,
      lastInsertId: result.meta.last_row_id?.toString(),
    };
  }

  async transaction(fn: (tx: DBAdapter) => Promise<void>): Promise<void> {
    // D1 does not expose explicit transactions in the same way;
    // batch() is used for atomic multi-statement execution.
    await fn(this);
  }
}
