import { NextResponse } from "next/server";
import { ValidationError } from "@/src/shared/errors";
import { parseAnswerKeyCsv, parseStudentResponsesCsv } from "@/src/modules/grading/server/parsers";
import { gradeExams } from "@/src/modules/grading/server/grading";

export const runtime = "nodejs";

function inferAnswerFormat(answerKeyText: string): "letters" | "powers_of_two" {
  // Heurística simples: se a maioria dos valores (Q*) parecem números → powers_of_two; caso contrário → letters.
  const lines = answerKeyText.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return "letters";
  const sample = lines.slice(1, Math.min(lines.length, 6)).join(",");
  const tokens = sample.split(",").map((t) => t.trim()).filter(Boolean);
  const numeric = tokens.filter((t) => /^-?\d+$/.test(t)).length;
  return numeric >= Math.max(1, Math.floor(tokens.length * 0.6)) ? "powers_of_two" : "letters";
}

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const mode = String(form.get("mode") ?? "");
    const batchId = String(form.get("batchId") ?? "").trim() || undefined;

    const answerKeyFile = form.get("answerKeyCsv");
    const responsesFile = form.get("responsesCsv");
    if (!(answerKeyFile instanceof File)) throw new ValidationError("answerKeyCsv file is required");
    if (!(responsesFile instanceof File)) throw new ValidationError("responsesCsv file is required");

    const answerKeyText = await answerKeyFile.text();
    const responsesText = await responsesFile.text();

    const answerKey = parseAnswerKeyCsv(answerKeyText);
    const { responses, errors: parserErrors } = parseStudentResponsesCsv(responsesText);
    const answerFormat = inferAnswerFormat(answerKeyText);

    if (mode !== "strict" && mode !== "partial") throw new ValidationError("mode must be strict or partial");

    const result = await gradeExams({
      answerKey,
      responses,
      mode,
      answerFormat,
      batchId,
      parserErrors
    });

    return NextResponse.json({ ok: true, data: result });
  } catch (err) {
    if (err instanceof ValidationError) {
      return NextResponse.json({ ok: false, error: { code: err.code, message: err.message, details: err.details } }, { status: err.status });
    }
    return NextResponse.json({ ok: false, error: { code: "internal_error", message: "Unexpected error" } }, { status: 500 });
  }
}

