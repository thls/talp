import { NextResponse } from "next/server";
import { getExamsService } from "@/src/modules/exams/server/use-cases";
import { toErrorResponse } from "@/src/shared/http";

export async function GET() {
  try {
    const service = getExamsService();
    const exams = await service.list();
    return NextResponse.json({ ok: true, data: exams });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    const service = getExamsService();
    const payload = await req.json();
    const created = await service.create(payload);
    return NextResponse.json({ ok: true, data: created }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}

