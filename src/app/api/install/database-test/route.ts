import { NextRequest } from "next/server";
import { verifyDatabaseConnection } from "@/lib/install/installer";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    await verifyDatabaseConnection(body);
    return new Response(JSON.stringify({ ok: true }), {
      headers: { "content-type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      headers: { "content-type": "application/json" },
      status: 400,
    });
  }
}
