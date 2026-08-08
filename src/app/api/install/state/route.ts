import { getInstallState } from "@/lib/install/config";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = getInstallState();
  return new Response(JSON.stringify(state), {
    headers: { "content-type": "application/json" },
  });
}
