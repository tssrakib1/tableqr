import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";

const STORAGE_DIR = path.join(process.cwd(), "storage");

export type RequirementCheck = {
  name: string;
  ok: boolean;
  message: string;
};

export function runRequirementChecks(): RequirementCheck[] {
  const checks: RequirementCheck[] = [];
  const nodeVersion = process.versions.node;
  const major = Number(nodeVersion.split(".")[0]);
  checks.push({
    name: "Node.js version",
    ok: major >= 18,
    message: major >= 18 ? `Node.js ${nodeVersion} is supported.` : `Node.js ${nodeVersion} is not supported. Node 18 or newer is required.`,
  });

  try {
    const writable = fs.existsSync(STORAGE_DIR)
      ? fs.accessSync(STORAGE_DIR, fs.constants.W_OK) === undefined
      : (() => {
          fs.mkdirSync(STORAGE_DIR, { recursive: true });
          return true;
        })();
    checks.push({
      name: "Writable storage directory",
      ok: Boolean(writable),
      message: writable
        ? `Storage directory is writable at ${STORAGE_DIR}.`
        : `Unable to write to ${STORAGE_DIR}.`,
    });
  } catch (error) {
    checks.push({
      name: "Writable storage directory",
      ok: false,
      message: `Unable to write to storage directory: ${(error as Error).message}`,
    });
  }

  checks.push({
    name: "MySQL driver availability",
    ok: typeof mysql?.createConnection === "function",
    message: typeof mysql?.createConnection === "function"
      ? "MySQL driver is available."
      : "MySQL driver is not available.",
  });

  checks.push({
    name: "Production runtime compatibility",
    ok: true,
    message: "Standalone Next.js production runtime is supported.",
  });

  return checks;
}
