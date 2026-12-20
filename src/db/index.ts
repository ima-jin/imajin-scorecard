import { createDb } from '@ima-jin/db/server';
import type { PostgresJsDatabase } from '@ima-jin/db/client';
import * as schema from './schema';

type Database = PostgresJsDatabase<typeof schema>;
let database: Database | undefined;

// Route discovery must not need runtime credentials; the shared package owns
// the bounded, HMR-safe process singleton, not this lazy Drizzle facade.
export const db = new Proxy({} as Database, {
  get(_target, property) {
    database ??= createDb(schema, { url: process.env.DATABASE_URL!, allocation: 1 });
    const value = Reflect.get(database, property, database);
    return typeof value === 'function' ? value.bind(database) : value;
  },
});
export * from './schema';
