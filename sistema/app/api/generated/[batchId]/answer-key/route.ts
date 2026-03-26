import { promises as fs } from "node:fs";
import { NextResponse } from "next/server";
import { getGenerationPaths } from "@/src/modules/generation/server/storage";

type Ctx = { params: Promise<{ batchId: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { batchId } = await ctx.params;
  const paths = getGenerationPaths(batchId);

  try {
    const csv = await fs.readFile(paths.answerKeyCsv, "utf8");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="answer-key-${batchId}.csv"`
      }
    });
  } catch {
    return NextResponse.json({ ok: false, error: { code: "not_found", message: "Answer key not found" } }, { status: 404 });
  }
}

