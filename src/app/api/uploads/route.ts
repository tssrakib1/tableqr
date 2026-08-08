import { eq } from "drizzle-orm";
import { db } from "@/db";
import { media } from "@/db/schema";
import { isAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"];

export async function POST(request: Request) {
  try {
    if (!(await isAuthenticated())) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return Response.json({ error: "Invalid form data" }, { status: 400 });
    }

    const file = formData.get("file");

    if (!(file instanceof File)) {
      return Response.json({ error: "No file uploaded" }, { status: 422 });
    }
    if (!ALLOWED.includes(file.type)) {
      return Response.json({ error: "Only JPG, PNG, WEBP, GIF or SVG allowed" }, { status: 422 });
    }
    if (file.size > MAX_BYTES) {
      return Response.json({ error: "Max file size is 4MB" }, { status: 422 });
    }

    let buffer: Buffer;
    try {
      buffer = Buffer.from(await file.arrayBuffer());
    } catch {
      return Response.json({ error: "Failed to read uploaded file" }, { status: 400 });
    }

    let id: number;
    try {
      const result = await db.insert(media).values({
        mimeType: file.type,
        data: buffer.toString("base64"),
      });
      const insertResult = Array.isArray(result) ? result[0] : result;
      const insertId = (insertResult as { insertId?: number | bigint }).insertId;
      id = typeof insertId === "number" ? insertId : typeof insertId === "bigint" ? Number(insertId) : 0;
    } catch (error) {
      console.error("Upload insert failed", error);
      return Response.json({ error: "Failed to store uploaded file" }, { status: 500 });
    }

    if (!id) {
      return Response.json({ error: "Failed to create media record" }, { status: 500 });
    }

    let row;
    try {
      [row] = await db.select().from(media).where(eq(media.id, id)).limit(1);
    } catch (error) {
      console.error("Upload load failed", error);
      return Response.json({ error: "Failed to load media record" }, { status: 500 });
    }

    return Response.json({ url: `/api/media/${row?.id ?? id}` });
  } catch (error) {
    console.error("Upload route failed", error);
    return Response.json({ error: "Upload failed" }, { status: 500 });
  }
}
