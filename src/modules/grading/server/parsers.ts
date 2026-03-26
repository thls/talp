import { ValidationError } from "@/src/shared/errors";
import { parseCsv } from "@/src/shared/csv";
import type { AnswerKey, StudentResponse } from "../domain/types";

function normalizeHeader(h: string) {
  return h.trim().toLowerCase().replaceAll(" ", "_");
}

function findHeaderIndex(headers: string[], candidates: string[]) {
  const norm = headers.map(normalizeHeader);
  for (const c of candidates) {
    const idx = norm.indexOf(normalizeHeader(c));
    if (idx >= 0) return idx;
  }
  return -1;
}

function findQuestionColumns(headers: string[]) {
  const cols: { q: number; idx: number }[] = [];
  headers.forEach((h, idx) => {
    const m = h.trim().match(/^q(\d+)$/i);
    if (m) cols.push({ q: Number(m[1]), idx });
  });
  cols.sort((a, b) => a.q - b.q);
  return cols;
}

export function parseAnswerKeyCsv(text: string): AnswerKey {
  const rows = parseCsv(text);
  if (rows.length < 2) throw new ValidationError("Answer key CSV must have header + at least one row");
  const header = rows[0]!;
  const examIdx = findHeaderIndex(header, ["examNumber", "exam_number", "prova", "exam"]);
  if (examIdx < 0) throw new ValidationError("Answer key CSV must include an examNumber column");

  const qCols = findQuestionColumns(header);
  if (qCols.length < 1) throw new ValidationError("Answer key CSV must include Q1..QN columns");

  const nQuestions = qCols.length;
  const byExamNumber = new Map<number, string[]>();

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r]!;
    const examRaw = (row[examIdx] ?? "").trim();
    const examNumber = Number(examRaw);
    if (!Number.isFinite(examNumber) || examNumber < 1) continue;
    const answers = qCols.map(({ idx }) => (row[idx] ?? "").trim());
    byExamNumber.set(examNumber, answers);
  }

  return { nQuestions, byExamNumber };
}

export function parseStudentResponsesCsv(text: string): { responses: StudentResponse[]; errors: { rowIndex: number; message: string }[] } {
  const rows = parseCsv(text);
  if (rows.length < 2) throw new ValidationError("Student responses CSV must have header + at least one row");
  const header = rows[0]!;
  const examIdx = findHeaderIndex(header, ["examNumber", "exam_number", "prova", "exam"]);
  if (examIdx < 0) throw new ValidationError("Student responses CSV must include an examNumber column");

  const nameIdx = findHeaderIndex(header, ["studentName", "student_name", "name", "nome", "aluno"]);
  const cpfIdx = findHeaderIndex(header, ["cpf", "document", "documento"]);

  const qCols = findQuestionColumns(header);
  if (qCols.length < 1) throw new ValidationError("Student responses CSV must include Q1..QN columns");

  const responses: StudentResponse[] = [];
  const errors: { rowIndex: number; message: string }[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r]!;
    const examRaw = (row[examIdx] ?? "").trim();
    const examNumber = Number(examRaw);
    if (!Number.isFinite(examNumber) || examNumber < 1) {
      errors.push({ rowIndex: r + 1, message: `Invalid examNumber: '${examRaw}'` });
      continue;
    }

    const studentName = nameIdx >= 0 ? String(row[nameIdx] ?? "").trim() : "";
    const cpf = cpfIdx >= 0 ? String(row[cpfIdx] ?? "").trim() : "";

    const answers = qCols.map(({ idx }) => (row[idx] ?? "").trim());
    responses.push({ examNumber, studentName, cpf, answers });
  }

  return { responses, errors };
}

