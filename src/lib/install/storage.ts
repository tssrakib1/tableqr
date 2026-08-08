import fs from "node:fs";
import path from "node:path";

const STORAGE_DIR = path.join(process.cwd(), "storage");
const INSTALL_FILE = path.join(STORAGE_DIR, "install.json");
const APP_CONFIG_FILE = path.join(STORAGE_DIR, "app-config.json");

function ensureStorageDirectory(): void {
  if (!fs.existsSync(STORAGE_DIR)) {
    fs.mkdirSync(STORAGE_DIR, { recursive: true });
  }
}

function readJsonFile<T>(filePath: string): T | null {
  if (!fs.existsSync(filePath)) {
    return null;
  }

  try {
    const raw = fs.readFileSync(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJsonFile(filePath: string, value: unknown): void {
  ensureStorageDirectory();
  const data = JSON.stringify(value, null, 2);
  fs.writeFileSync(filePath, data, { mode: 0o600 });
}

export type InstallState = {
  installed: boolean;
  installedAt?: string;
  version?: string;
};

export type AppConfig = {
  databaseUrl: string;
  appUrl: string;
  appSecret: string;
  adminPasswordHash: string;
  appName: string;
  currency: string;
  timezone?: string;
};

export function readInstallState(): InstallState {
  const state = readJsonFile<InstallState>(INSTALL_FILE);
  if (!state?.installed) {
    return { installed: false };
  }
  return state;
}

export function writeInstallState(state: InstallState): void {
  writeJsonFile(INSTALL_FILE, state);
}

export function readAppConfig(): AppConfig | null {
  return readJsonFile<AppConfig>(APP_CONFIG_FILE);
}

export function writeAppConfig(config: AppConfig): void {
  writeJsonFile(APP_CONFIG_FILE, config);
}
