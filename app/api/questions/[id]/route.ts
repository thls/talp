import { NextResponse } from "next/server";
import { getQuestionsService } from "@/src/modules/questions/server/use-cases";
import { toErrorResponse } from "@/src/shared/http";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const service = getQuestionsService();
    const q = await service.getById(id);
    if (!q) return NextResponse.json({ ok: false, error: { code: "not_found", message: "Question not found" } }, { status: 404 });
    return NextResponse.json({ ok: true, data: q });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function PUT(req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const payload = await req.json();
    const service = getQuestionsService();
    const updated = await service.update(id, payload);
    return NextResponse.json({ ok: true, data: updated });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const service = getQuestionsService();
    await service.delete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return toErrorResponse(err);
  }
}

