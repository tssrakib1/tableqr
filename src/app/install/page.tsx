"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Card, Input, SubmitButton } from "@/components/admin/ui";

const STEPS = ["Welcome", "Requirements", "Database", "Settings"] as const;

type Step = (typeof STEPS)[number];

function getStepTitle(step: Step) {
  switch (step) {
    case "Welcome":
      return "Welcome to QRDine installation";
    case "Requirements":
      return "Server requirements";
    case "Database":
      return "Database connection";
    case "Settings":
      return "Application settings";
  }
}

export default function InstallPage() {
  const [step, setStep] = useState<Step>("Welcome");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [installData, setInstallData] = useState({
    host: "127.0.0.1",
    port: "3306",
    database: "qr_menu",
    username: "root",
    password: "",
    appName: "QRDine",
    appUrl: typeof window !== "undefined" ? window.location.origin : "",
    adminPassword: "",
    confirmPassword: "",
    currency: "BDT",
    timezone: "UTC",
  });

  async function runRequirementChecks() {
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch("/api/install/check", { method: "GET" });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Requirement check failed");
      setMessage("All required checks passed.");
      setStep("Database");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function testDatabase() {
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch("/api/install/database-test", {
        method: "POST",
        body: JSON.stringify({
          host: installData.host,
          port: installData.port,
          database: installData.database,
          username: installData.username,
          password: installData.password,
        }),
        headers: { "content-type": "application/json" },
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Connection failed");
      setMessage("Database connection verified.");
      setStep("Settings");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function submitInstallation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    if (installData.adminPassword !== installData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/install/complete", {
        method: "POST",
        body: JSON.stringify({
          host: installData.host,
          port: installData.port,
          database: installData.database,
          username: installData.username,
          password: installData.password,
          appName: installData.appName,
          appUrl: installData.appUrl,
          adminPassword: installData.adminPassword,
          currency: installData.currency,
          timezone: installData.timezone,
        }),
        headers: { "content-type": "application/json" },
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Installation failed");
      setMessage("Installation completed successfully. Redirecting...");
      window.location.href = "/";
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white px-5 py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="text-center">
          <p className="mb-2 text-sm uppercase tracking-[0.3em] text-slate-400">QRDine installer</p>
          <h1 className="text-4xl font-bold">Application Installation</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-400">
            Complete the browser installer to configure the app, database, and admin account.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {STEPS.map((current) => (
            <div key={current} className={`rounded-3xl border px-4 py-5 ${current === step ? "border-rose-500 bg-rose-950/10" : "border-slate-800 bg-slate-900/70"}`}>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{current}</p>
            </div>
          ))}
        </div>

        <Card title={getStepTitle(step)}>
          {error && <div className="mb-4 rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</div>}
          {message && <div className="mb-4 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{message}</div>}

          {step === "Welcome" && (
            <div className="space-y-4">
              <p>Welcome to QRDine. This installer creates your runtime config, initializes the database, and locks itself after success.</p>
              <button
                type="button"
                onClick={() => setStep("Requirements")}
                className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
              >
                Start installation
              </button>
            </div>
          )}

          {step === "Requirements" && (
            <div className="space-y-4">
              <p>Click the button below to verify server requirements and runtime readiness.</p>
              <button
                type="button"
                disabled={loading}
                onClick={runRequirementChecks}
                className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {loading ? "Checking…" : "Run checks"}
              </button>
            </div>
          )}

          {step === "Database" && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Input label="Database host" value={installData.host} onChange={(event) => setInstallData({ ...installData, host: event.target.value })} />
                <Input label="Database port" type="number" value={installData.port} onChange={(event) => setInstallData({ ...installData, port: event.target.value })} />
                <Input label="Database name" value={installData.database} onChange={(event) => setInstallData({ ...installData, database: event.target.value })} />
                <Input label="Database username" value={installData.username} onChange={(event) => setInstallData({ ...installData, username: event.target.value })} />
                <Input label="Database password" type="password" value={installData.password} onChange={(event) => setInstallData({ ...installData, password: event.target.value })} />
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={testDatabase}
                className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {loading ? "Testing…" : "Test database"}
              </button>
            </div>
          )}

          {step === "Settings" && (
            <form onSubmit={submitInstallation} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Input label="Restaurant name" value={installData.appName} onChange={(event) => setInstallData({ ...installData, appName: event.target.value })} />
                <Input label="Application URL" value={installData.appUrl} onChange={(event) => setInstallData({ ...installData, appUrl: event.target.value })} />
                <Input label="Admin password" type="password" value={installData.adminPassword} onChange={(event) => setInstallData({ ...installData, adminPassword: event.target.value })} />
                <Input label="Confirm admin password" type="password" value={installData.confirmPassword} onChange={(event) => setInstallData({ ...installData, confirmPassword: event.target.value })} />
                <Input label="Currency" value={installData.currency} onChange={(event) => setInstallData({ ...installData, currency: event.target.value })} />
                <Input label="Timezone" value={installData.timezone} onChange={(event) => setInstallData({ ...installData, timezone: event.target.value })} />
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <SubmitButton>{loading ? "Installing…" : "Finish installation"}</SubmitButton>
                <button
                  type="button"
                  onClick={() => setStep("Database")}
                  className="rounded-xl border border-slate-700 bg-transparent px-5 py-3 text-sm font-semibold text-slate-200"
                >
                  Back
                </button>
              </div>
            </form>
          )}
        </Card>
      </div>
    </main>
  );
}
