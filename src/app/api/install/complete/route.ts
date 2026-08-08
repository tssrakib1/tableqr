import { NextResponse, type NextRequest } from "next/server";
import { runInstallation } from "@/lib/install/installer";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    await runInstallation(body);

    const response = NextResponse.json({ ok: true });
    response.cookies.set("qrdine-installed", "true", {
      path: "/",
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });

    return response;
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
