import { readAppConfig, readInstallState, writeAppConfig, writeInstallState, type AppConfig, type InstallState } from "./storage";

export type { AppConfig, InstallState } from "./storage";

export function isInstallerEnabled(): boolean {
  const raw = process.env.INSTALLER_ENABLED;

  if (!raw) {
    return true;
  }

  const value = raw.trim().toLowerCase();
  return value !== "false" && value !== "0" && value !== "off";
}

export function getInstallState(): InstallState {
  if (!isInstallerEnabled()) {
    return { installed: true };
  }

  return readInstallState();
}

export function saveInstallState(state: InstallState): void {
  writeInstallState(state);
}

export function getAppConfig(): AppConfig | null {
  if (!isInstallerEnabled()) {
    return null;
  }

  return readAppConfig();
}

export function saveAppConfig(config: AppConfig): void {
  writeAppConfig(config);
}

export function getRuntimeConfig(): {
  databaseUrl?: string;
  appUrl?: string;
  appSecret?: string;
  adminPasswordHash?: string;
  appName?: string;
  currency?: string;
  timezone?: string;
} {
  const config = isInstallerEnabled() ? readAppConfig() : null;
  return {
    databaseUrl: process.env.DATABASE_URL ?? config?.databaseUrl,
    appUrl: process.env.APP_URL ?? config?.appUrl,
    appSecret: process.env.APP_SECRET ?? config?.appSecret,
    adminPasswordHash: process.env.ADMIN_PASSWORD_HASH ?? config?.adminPasswordHash,
    appName: process.env.APP_NAME ?? config?.appName,
    currency: process.env.CURRENCY ?? config?.currency,
    timezone: process.env.TIMEZONE ?? config?.timezone,
  };
}
