import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import { hashPassword } from "@/lib/auth";
import { settings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { saveAppConfig, saveInstallState, type AppConfig, type InstallState } from "./config";

export type InstallInput = {
  host: string;
  port: string;
  database: string;
  username: string;
  password: string;
  appName: string;
  appUrl: string;
  adminPassword: string;
  currency: string;
  timezone?: string;
};

const MIGRATIONS_TABLE = "__drizzle_migrations";
const MIGRATIONS_DIR = path.join(process.cwd(), "drizzle");
const JOURNAL_PATH = path.join(MIGRATIONS_DIR, "meta", "_journal.json");

function buildDatabaseUrl(input: InstallInput): string {
  const user = encodeURIComponent(input.username.trim());
  const password = encodeURIComponent(input.password);
  const host = input.host.trim();
  const port = input.port.trim();
  const database = input.database.trim();
  return `mysql://${user}:${password}@${host}:${port}/${database}?charset=utf8mb4&timezone=Z`;
}

function buildServerUrl(input: InstallInput): string {
  const user = encodeURIComponent(input.username.trim());
  const password = encodeURIComponent(input.password);
  const host = input.host.trim();
  const port = input.port.trim();
  return `mysql://${user}:${password}@${host}:${port}/?charset=utf8mb4&timezone=Z`;
}

function normalizeAppUrl(value: string): string {
  return value.trim().replace(/\/+$/, "");
}

function buildAppSecret(): string {
  return crypto.randomBytes(48).toString("hex");
}

function isSafeMysqlError(error: unknown): boolean {
  const err = error as { errno?: number; code?: string };
  return [1005, 1022, 1050, 1060, 1061, 1062, 107, 1007, 1557].includes(err.errno ?? 0);
}

function splitSqlStatements(sql: string): string[] {
  return sql
    .split(/;\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)
    .filter((statement) => !statement.startsWith("-->"));
}

async function executeSqlSafe(connection: mysql.Connection, statement: string): Promise<void> {
  try {
    await connection.query(statement);
  } catch (error) {
    if (isSafeMysqlError(error)) {
      return;
    }
    throw error;
  }
}

async function executeMigrationBatch(connection: mysql.Connection, sql: string): Promise<void> {
  const statements = splitSqlStatements(sql);
  for (const statement of statements) {
    await executeSqlSafe(connection, `${statement};`);
  }
}

async function ensureMigrationsTable(connection: mysql.Connection): Promise<void> {
  await connection.query(`CREATE TABLE IF NOT EXISTS \`${MIGRATIONS_TABLE}\` (id int AUTO_INCREMENT PRIMARY KEY, tag varchar(255) NOT NULL UNIQUE, hash varchar(128) NOT NULL, applied_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP)`);
}

async function readAppliedMigrationTags(connection: mysql.Connection): Promise<Set<string>> {
  try {
    const [rows] = await connection.query(`SELECT tag FROM \`${MIGRATIONS_TABLE}\``);
    const tags = (rows as Array<{ tag: string }>).map((row) => row.tag);
    return new Set(tags);
  } catch {
    return new Set();
  }
}

async function loadMigrations(): Promise<Array<{ tag: string; sql: string[]; hash: string }>> {
  const sqlFiles = fs.existsSync(MIGRATIONS_DIR)
    ? fs
        .readdirSync(MIGRATIONS_DIR)
        .filter((file) => file.endsWith(".sql"))
        .sort()
    : [];

  const journal = fs.existsSync(JOURNAL_PATH)
    ? JSON.parse(fs.readFileSync(JOURNAL_PATH, "utf8")) as {
        entries: Array<{ tag: string; when: number; breakpoints: boolean }>;
      }
    : { entries: [] };

  const journalTags = new Set(journal.entries.map((entry) => entry.tag));
  const missingTags = sqlFiles
    .map((file) => path.basename(file, ".sql"))
    .filter((tag) => !journalTags.has(tag));

  const migrationEntries = [...journal.entries, ...missingTags.map((tag) => ({ tag, when: Date.now(), breakpoints: true }))];

  return migrationEntries.map((entry) => {
    const migrationPath = path.join(MIGRATIONS_DIR, `${entry.tag}.sql`);
    if (!fs.existsSync(migrationPath)) {
      throw new Error(`Missing migration file: ${entry.tag}.sql`);
    }
    const raw = fs.readFileSync(migrationPath, "utf8");
    return {
      tag: entry.tag,
      hash: crypto.createHash("sha256").update(raw).digest("hex"),
      sql: raw.split("--> statement-breakpoint"),
    };
  });
}

async function applyPendingMigrations(databaseUrl: string): Promise<void> {
  const connection = await mysql.createConnection({ uri: databaseUrl });
  try {
    await ensureMigrationsTable(connection);
    const appliedTags = await readAppliedMigrationTags(connection);
    const migrations = await loadMigrations();

    for (const migration of migrations) {
      if (appliedTags.has(migration.tag)) {
        continue;
      }

      for (const rawStatement of migration.sql) {
        const trimmed = rawStatement.trim();
        if (!trimmed) continue;
        await executeMigrationBatch(connection, trimmed);
      }

      await connection.query(`INSERT INTO \`${MIGRATIONS_TABLE}\` (tag, hash) VALUES (?, ?)`, [migration.tag, migration.hash]);
    }
  } finally {
    await connection.end();
  }
}

async function ensureDatabaseExists(input: InstallInput): Promise<void> {
  const connection = await mysql.createConnection({ uri: buildServerUrl(input) });
  try {
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${input.database.trim()}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  } finally {
    await connection.end();
  }
}

export async function verifyDatabaseConnection(input: InstallInput): Promise<void> {
  const directUrl = buildDatabaseUrl(input);
  await ensureDatabaseExists(input);
  const connection = await mysql.createConnection({ uri: directUrl });
  try {
    await connection.query("SELECT 1");
  } finally {
    await connection.end();
  }
}

export async function runInstallation(input: InstallInput): Promise<void> {
  const normalizedUrl = buildDatabaseUrl(input);
  await ensureDatabaseExists(input);
  await applyPendingMigrations(normalizedUrl);

  const connection = await mysql.createConnection({ uri: normalizedUrl });
  const db = drizzle(connection);
  const [row] = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);

  const adminPasswordHash = hashPassword(input.adminPassword);

  if (!row) {
    await db.insert(settings).values({
      id: 1,
      restaurantName: input.appName,
      tagline: "Fresh online restaurant ordering",
      currency: input.currency || "BDT",
      currencySymbol: input.currency === "USD" ? "$" : "৳",
      adminPasswordHash,
    });
  } else if (!row.adminPasswordHash) {
    await db.update(settings).set({ adminPasswordHash }).where(eq(settings.id, 1));
  }

  await connection.end();

  const appSecret = buildAppSecret();
  const config: AppConfig = {
    databaseUrl: normalizedUrl,
    appUrl: normalizeAppUrl(input.appUrl),
    appSecret,
    adminPasswordHash,
    appName: input.appName,
    currency: input.currency || "BDT",
    timezone: input.timezone?.trim() || "UTC",
  };

  saveAppConfig(config);

  const installState: InstallState = {
    installed: true,
    installedAt: new Date().toISOString(),
    version: getPackageVersion(),
  };

  saveInstallState(installState);
}

function getPackageVersion(): string {
  try {
    const packageJson = JSON.parse(fs.readFileSync(path.join(process.cwd(), "package.json"), "utf8"));
    return packageJson.version ?? "1.0.0";
  } catch {
    return "1.0.0";
  }
}
