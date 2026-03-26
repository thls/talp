import { NextResponse } from "next/server";
import { AppError } from "./errors";

export function toErrorResponse(err: unknown) {
  if (err instanceof AppError) {
    const body: Record<string, unknown> = { ok: false, error: { code: err.code, message: err.message } };
    if ("details" in err) body.error = { ...(body.error as object), details: (err as any).details };
    return NextResponse.json(body, { status: err.status });
  }

  return NextResponse.json(
    { ok: false, error: { code: "internal_error", message: "Unexpected error" } },
    { status: 500 }
  );
}

