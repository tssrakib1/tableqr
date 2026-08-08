import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

export function isPublicPath(pathname: string): boolean {
  return pathname === "/install" || pathname.startsWith("/api/install") || pathname.startsWith("/_next") || pathname === "/favicon.ico";
}

export function isInstallerEnabled(): boolean {
  const raw = process.env.INSTALLER_ENABLED;

  if (!raw) {
    return true;
  }

  const value = raw.trim().toLowerCase();
  return value !== "false" && value !== "0" && value !== "off";
}

export function resolveInstallRedirect(pathname: string, installed: boolean): string | null {
  if (!isInstallerEnabled()) {
    return null;
  }

  if (!installed) {
    if (isPublicPath(pathname)) {
      return null;
    }
    return "/install";
  }

  if (pathname === "/install") {
    return "/";
  }

  return null;
}

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === "/middleware-test") {
    return NextResponse.json({ middleware: true }, { status: 418 });
  }

  if (!isInstallerEnabled() && request.nextUrl.pathname === "/install") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}
