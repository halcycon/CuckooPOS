import type { DBAdapter } from './adapter';

/** Minimal interface matching the better-sqlite3 Database API */
interface BetterSQLite3Database {
  prepare(sql: string): {
    all(...params: unknown[]): unknown[];
    run(...params: unknown[]): { changes: number; lastInsertRowid?: number | bigint };
  };
  pragma(pragma: string): unknown;
  transaction<T>(fn: () => T): () => T;
}

/**
 * Local SQLite adapter using the `better-sqlite3` package.
 * Used for local development and Docker deployments.
 */
export class SQLiteAdapter implements DBAdapter {
  private db: BetterSQLite3Database;

  constructor(dbPath: string) {
    // Dynamic require so that better-sqlite3 is only loaded in Node environments
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Database = require('better-sqlite3') as (path: string) => BetterSQLite3Database;
    this.db = Database(dbPath);
    this.db.pragma('journal_mode = WAL');
    this.db.pragma('foreign_keys = ON');
  }

  async query<T = unknown>(sql: string, params?: unknown[]): Promise<T[]> {
    const stmt = this.db.prepare(sql);
    return stmt.all(...(params ?? [])) as T[];
  }

  async execute(sql: string, params?: unknown[]) {
    const stmt = this.db.prepare(sql);
    const result = stmt.run(...(params ?? []));
    return {
      changes: result.changes,
      lastInsertId: result.lastInsertRowid?.toString(),
    };
  }

  async transaction(fn: (tx: DBAdapter) => Promise<void>): Promise<void> {
    const trx = this.db.transaction(() => {
      void fn(this);
    });
    trx();
  }
}
