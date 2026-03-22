/**
 * Abstract database adapter interface.
 * Allows CuckooPOS to run on Cloudflare D1, local SQLite, or other backends.
 */
export interface DBAdapter {
  /** Execute a query that returns rows */
  query<T = unknown>(sql: string, params?: unknown[]): Promise<T[]>;
  /** Execute a statement that returns affected rows / last insert id */
  execute(sql: string, params?: unknown[]): Promise<{ changes: number; lastInsertId?: string }>;
  /** Run multiple statements in a transaction */
  transaction(fn: (tx: DBAdapter) => Promise<void>): Promise<void>;
}
