import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";

const MIGRATIONS_TABLE = "__drizzle_migrations";
const MIGRATIONS_DIR = path.join(process.cwd(), "drizzle");

export function getMigrationFiles(dir = MIGRATIONS_DIR): string[] {
  if (!fs.existsSync(dir)) {
    return [];
  }

  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".sql"))
    .sort((a, b) => a.localeCompare(b));
}

export function normalizeMigrationSql(sql: string): string {
  return sql
    .split("--> statement-breakpoint")
    .map((part) => part.trim())
    .filter(Boolean)
    .join("\n");
}

function splitSqlStatements(sql: string): string[] {
  return sql
    .split(/;\s*(?:\r?\n|$)/)
    .map((statement) => statement.trim())
    .filter(Boolean);
}

async function ensureDatabaseExists(databaseUrl: string): Promise<void> {
  const url = new URL(databaseUrl);
  const databaseName = url.pathname.replace(/^\/+/, "").trim();

  if (!databaseName) {
    return;
  }

  const serverUrl = new URL(databaseUrl);
  serverUrl.pathname = "/";

  const connection = await mysql.createConnection({ uri: serverUrl.toString() });
  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${databaseName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
  } finally {
    await connection.end();
  }
}

async function ensureMigrationsTable(connection: mysql.Connection): Promise<void> {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS \`${MIGRATIONS_TABLE}\` (
      id int AUTO_INCREMENT PRIMARY KEY,
      tag varchar(255) NULL,
      hash varchar(128) NULL,
      applied_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const [tagColumns] = await connection.query(`SHOW COLUMNS FROM \`${MIGRATIONS_TABLE}\` LIKE 'tag'`);
  if ((tagColumns as unknown[]).length === 0) {
    await connection.query(`ALTER TABLE \`${MIGRATIONS_TABLE}\` ADD COLUMN tag varchar(255) NULL AFTER id`);
  }

  const [hashColumns] = await connection.query(`SHOW COLUMNS FROM \`${MIGRATIONS_TABLE}\` LIKE 'hash'`);
  if ((hashColumns as unknown[]).length === 0) {
    await connection.query(`ALTER TABLE \`${MIGRATIONS_TABLE}\` ADD COLUMN hash varchar(128) NULL AFTER tag`);
  }

  const [appliedAtColumns] = await connection.query(`SHOW COLUMNS FROM \`${MIGRATIONS_TABLE}\` LIKE 'applied_at'`);
  if ((appliedAtColumns as unknown[]).length === 0) {
    await connection.query(
      `ALTER TABLE \`${MIGRATIONS_TABLE}\` ADD COLUMN applied_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER hash`,
    );
  }

  try {
    await connection.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS \`${MIGRATIONS_TABLE}_tag_idx\` ON \`${MIGRATIONS_TABLE}\` (tag)`,
    );
  } catch (error) {
    if (!isSafeMysqlError(error)) {
      throw error;
    }
  }
}

async function readAppliedMigrationTags(connection: mysql.Connection): Promise<Set<string>> {
  try {
    const [rows] = await connection.query(`SELECT tag FROM \`${MIGRATIONS_TABLE}\` WHERE tag IS NOT NULL`);
    const tags = (rows as Array<{ tag: string }>).map((row) => row.tag);
    return new Set(tags);
  } catch {
    return new Set();
  }
}

function isSafeMysqlError(error: unknown): boolean {
  const err = error as { errno?: number; code?: string };
  return [1005, 1022, 1050, 1060, 1061, 1062, 107, 1007, 1557].includes(err.errno ?? 0);
}

async function executeStatementSafely(connection: mysql.Connection, statement: string): Promise<void> {
  try {
    await connection.query(statement);
  } catch (error) {
    if (isSafeMysqlError(error)) {
      return;
    }
    throw error;
  }
}

async function applyMigration(connection: mysql.Connection, migrationFile: string): Promise<void> {
  const tag = path.basename(migrationFile, ".sql");
  const sqlFilePath = path.join(MIGRATIONS_DIR, migrationFile);
  const raw = fs.readFileSync(sqlFilePath, "utf8");
  const hash = crypto.createHash("sha256").update(raw).digest("hex");
  const normalized = normalizeMigrationSql(raw);
  const statements = splitSqlStatements(normalized);

  for (const statement of statements) {
    await executeStatementSafely(connection, statement);
  }

  await connection.query(
    `INSERT INTO \`${MIGRATIONS_TABLE}\` (tag, hash) VALUES (?, ?)
    ON DUPLICATE KEY UPDATE hash = VALUES(hash), applied_at = CURRENT_TIMESTAMP`,
    [tag, hash],
  );
}

export async function ensureDatabaseReady(databaseUrl = process.env.DATABASE_URL): Promise<void> {
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required");
  }

  await ensureDatabaseExists(databaseUrl);

  const connection = await mysql.createConnection({ uri: databaseUrl });
  try {
    await ensureMigrationsTable(connection);
    const appliedTags = await readAppliedMigrationTags(connection);

    for (const file of getMigrationFiles()) {
      const tag = path.basename(file, ".sql");
      if (appliedTags.has(tag)) {
        continue;
      }

      await applyMigration(connection, file);
    }
  } finally {
    await connection.end();
  }
}
