import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { settingsRepository } from "@/lib/repositories/settings.repository";
import { getBaseUrl } from "@/lib/base-url";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const type = url.searchParams.get("type") === "delivery" ? "delivery" : "dine-in";
  const table = url.searchParams.get("table") ?? "";
  const size = Math.min(Math.max(Number(url.searchParams.get("size") ?? 640), 200), 1400);
  const download = url.searchParams.get("download") === "1";

  const settings = await settingsRepository.get();
  const baseUrl = await getBaseUrl();
  const target =
    type === "dine-in"
      ? `${baseUrl}/menu/dine-in${table ? `?table=${encodeURIComponent(table)}` : ""}`
      : `${baseUrl}/menu/delivery`;

  const buffer = await QRCode.toBuffer(target, {
    width: size,
    margin: 2,
    errorCorrectionLevel: "H",
    color: { dark: settings.themeColor, light: "#FFFFFF" },
  });

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "content-type": "image/png",
      "cache-control": "no-store",
      ...(download
        ? {
            "content-disposition": `attachment; filename="${type}${table ? `-table-${table}` : ""}-qr.png"`,
          }
        : {}),
    },
  });
}
