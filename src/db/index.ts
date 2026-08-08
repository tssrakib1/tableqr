import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { getRuntimeConfig } from "@/lib/install/config";

const getDatabaseUrl = (): string | undefined =>
  process.env.DATABASE_URL ?? getRuntimeConfig().databaseUrl;

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsMysqlPool?: mysql.Pool;
};

function createPool(databaseUrl: string): mysql.Pool {
  return mysql.createPool({
    uri: databaseUrl,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });
}

export const pool = (() => {
  const databaseUrl = getDatabaseUrl();

  if (!databaseUrl) {
    return undefined;
  }

  if (!globalForDb.__arenaNextJsMysqlPool) {
    const poolInstance = createPool(databaseUrl);

    if (process.env.NODE_ENV !== "production") {
      globalForDb.__arenaNextJsMysqlPool = poolInstance;
    }

    void ensureDatabaseReady(databaseUrl).catch((error) => {
      console.error("Database bootstrap failed during startup:", error);
    });

    return poolInstance;
  }

  return globalForDb.__arenaNextJsMysqlPool;
})();

export const db = pool ? drizzle(pool) : null;

export function requireDb() {
  if (!db) {
    throw new Error("DATABASE_URL is required");
  }

  return db;
}
