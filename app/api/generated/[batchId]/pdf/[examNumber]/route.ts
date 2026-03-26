import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { getGenerationPaths } from "@/src/modules/generation/server/storage";

type Ctx = { params: Promise<{ batchId: string; examNumber: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { batchId, examNumber } = await ctx.params;
  const paths = getGenerationPaths(batchId);
  const filePath = path.join(paths.pdfDir, `${examNumber}.pdf`);

  try {
    const bytes = await fs.readFile(filePath);
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `attachment; filename="exam-${batchId}-${examNumber}.pdf"`
      }
    });
  } catch {
    return NextResponse.json({ ok: false, error: { code: "not_found", message: "PDF not found" } }, { status: 404 });
  }
}

