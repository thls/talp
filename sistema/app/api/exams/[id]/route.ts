import { NextResponse } from "next/server";
import { getExamsService } from "@/src/modules/exams/server/use-cases";
import { toErrorResponse } from "@/src/shared/http";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const service = getExamsService();
    const e = await service.getById(id);
    if (!e) return NextResponse.json({ ok: false, error: { code: "not_found", message: "Exam not found" } }, { status: 404 });
    return NextResponse.json({ ok: true, data: e });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function PUT(req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const payload = await req.json();
    const service = getExamsService();
    const updated = await service.update(id, payload);
    return NextResponse.json({ ok: true, data: updated });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const service = getExamsService();
    await service.delete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return toErrorResponse(err);
  }
}

