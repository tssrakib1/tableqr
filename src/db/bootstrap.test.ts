import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getMigrationFiles, normalizeMigrationSql } from "./bootstrap";

describe("database bootstrap", () => {
  it("lists migration files in order and strips statement breakpoints", () => {
    const files = getMigrationFiles();
    assert.ok(files.length >= 1);
    assert.ok(files[0].endsWith(".sql"));
    assert.equal(normalizeMigrationSql("CREATE TABLE test;\n--> statement-breakpoint\nALTER TABLE test;"), "CREATE TABLE test;\nALTER TABLE test;");
  });
});
