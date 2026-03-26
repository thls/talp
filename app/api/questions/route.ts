import { NextResponse } from "next/server";
import { getQuestionsService } from "@/src/modules/questions/server/use-cases";
import { toErrorResponse } from "@/src/shared/http";

export async function GET() {
  try {
    const service = getQuestionsService();
    const questions = await service.list();
    return NextResponse.json({ ok: true, data: questions });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    const service = getQuestionsService();
    const payload = await req.json();
    const created = await service.create(payload);
    return NextResponse.json({ ok: true, data: created }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}

