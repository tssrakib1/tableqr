import { runRequirementChecks } from "@/lib/install/requirements";

export const dynamic = "force-dynamic";

export async function GET() {
  const checks = runRequirementChecks();
  const ok = checks.every((item) => item.ok);
  return new Response(JSON.stringify({ ok, checks }), {
    headers: { "content-type": "application/json" },
    status: ok ? 200 : 400,
  });
}
