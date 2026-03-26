import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import archiver from "archiver";
import { PassThrough, Readable } from "node:stream";
import { getGenerationPaths } from "@/src/modules/generation/server/storage";

type Ctx = { params: Promise<{ batchId: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { batchId } = await ctx.params;
  const paths = getGenerationPaths(batchId);

  // valida existência do batch (CSV e pdfDir)
  try {
    await fs.access(paths.answerKeyCsv);
    await fs.access(paths.pdfDir);
  } catch {
    return NextResponse.json({ ok: false, error: { code: "not_found", message: "Batch not found" } }, { status: 404 });
  }

  const zip = archiver("zip", { zlib: { level: 9 } });
  const passthrough = new PassThrough();

  zip.on("error", (err) => {
    passthrough.destroy(err);
  });

  zip.pipe(passthrough);

  // CSV
  zip.file(paths.answerKeyCsv, { name: "answer-key.csv" });

  // PDFs
  const entries = await fs.readdir(paths.pdfDir, { withFileTypes: true });
  for (const e of entries) {
    if (!e.isFile()) continue;
    if (!e.name.toLowerCase().endsWith(".pdf")) continue;
    const full = path.join(paths.pdfDir, e.name);
    zip.file(full, { name: path.posix.join("pdf", e.name) });
  }

  void zip.finalize();

  const body = Readable.toWeb(passthrough) as unknown as ReadableStream;

  return new NextResponse(body, {
    status: 200,
    headers: {
      "content-type": "application/zip",
      "content-disposition": `attachment; filename="generated-${batchId}.zip"`
    }
  });
}

