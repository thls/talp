import { promises as fs } from "node:fs";
import { ValidationError } from "@/src/shared/errors";
import type { AnswerFormat, AnswerKey, GradeResult, GradingMode, StudentGrade, StudentResponse } from "../domain/types";
import { getGenerationPaths } from "@/src/modules/generation/server/storage";
import type { GeneratedExam } from "@/src/modules/generation/domain/types";

function normalizeLetters(raw: string): Set<number> {
  const letters = raw.toUpperCase().match(/[A-Z]/g) ?? [];
  const set = new Set<number>();
  for (const l of letters) {
    const idx = l.charCodeAt(0) - "A".charCodeAt(0);
    if (idx >= 0 && idx < 26) set.add(idx);
  }
  return set;
}

function normalizePowersOfTwo(raw: string): Set<number> {
  const trimmed = raw.trim();
  if (!trimmed) return new Set();
  const n = Number(trimmed);
  if (!Number.isInteger(n) || n < 0) throw new ValidationError(`Invalid powers_of_two answer: '${raw}'`);
  const set = new Set<number>();
  let v = n;
  let p = 0;
  while (v > 0 && p < 31) {
    if (v & 1) set.add(p);
    v = v >>> 1;
    p++;
  }
  return set;
}

function setsEqual(a: Set<number>, b: Set<number>) {
  if (a.size !== b.size) return false;
  for (const x of a) if (!b.has(x)) return false;
  return true;
}

function getCorrectSet(answerFormat: AnswerFormat, raw: string): Set<number> {
  return answerFormat === "letters" ? normalizeLetters(raw) : normalizePowersOfTwo(raw);
}

function getStudentSet(answerFormat: AnswerFormat, raw: string): Set<number> {
  return answerFormat === "letters" ? normalizeLetters(raw) : normalizePowersOfTwo(raw);
}

async function loadAlternativeCountsByExam(batchId: string): Promise<Map<number, number[]>> {
  const paths = getGenerationPaths(batchId);
  const raw = await fs.readFile(paths.generatedExamsJson, "utf8");
  const generated = JSON.parse(raw) as GeneratedExam[];

  const map = new Map<number, number[]>();
  for (const ge of generated) {
    map.set(
      ge.examNumber,
      ge.questions.map((q) => q.alternativeOrder.length)
    );
  }
  return map;
}

export async function gradeExams(opts: {
  answerKey: AnswerKey;
  responses: StudentResponse[];
  mode: GradingMode;
  answerFormat: AnswerFormat;
  batchId?: string;
  parserErrors: { rowIndex: number; message: string }[];
}): Promise<GradeResult> {
  const errors: { rowIndex: number; message: string }[] = [...opts.parserErrors];

  let altCountsByExam: Map<number, number[]> | undefined;
  if (opts.mode === "partial") {
    if (!opts.batchId) throw new ValidationError("batchId is required for partial grading");
    altCountsByExam = await loadAlternativeCountsByExam(opts.batchId);
  }

  const grades: StudentGrade[] = [];

  for (const r of opts.responses) {
    const key = opts.answerKey.byExamNumber.get(r.examNumber);
    if (!key) {
      errors.push({ rowIndex: -1, message: `No answer key row for examNumber ${r.examNumber}` });
      continue;
    }

    if (key.length !== opts.answerKey.nQuestions) {
      errors.push({ rowIndex: -1, message: `Answer key has inconsistent number of questions for examNumber ${r.examNumber}` });
      continue;
    }

    const perQuestion = [];
    let total = 0;

    for (let i = 0; i < opts.answerKey.nQuestions; i++) {
      const correctRaw = key[i] ?? "";
      const studentRaw = r.answers[i] ?? "";

      const correct = getCorrectSet(opts.answerFormat, correctRaw);
      let student: Set<number>;
      try {
        student = getStudentSet(opts.answerFormat, studentRaw);
      } catch (e) {
        errors.push({ rowIndex: -1, message: `Invalid student answer for exam ${r.examNumber} Q${i + 1}: ${(e as Error).message}` });
        student = new Set();
      }

      let score = 0;
      if (opts.mode === "strict") {
        score = setsEqual(student, correct) ? 1 : 0;
      } else {
        const altCounts = altCountsByExam?.get(r.examNumber);
        const altCount = altCounts?.[i];
        if (!altCount || altCount < 1) {
          throw new ValidationError(`Missing alternative counts for examNumber ${r.examNumber} Q${i + 1}`);
        }

        let correctSelected = 0;
        let incorrectSelected = 0;
        for (const s of student) {
          if (correct.has(s)) correctSelected++;
          else incorrectSelected++;
        }
        const incorrectCount = Math.max(0, altCount - correct.size);
        const incorrectUnselected = Math.max(0, incorrectCount - incorrectSelected);
        score = (correctSelected + incorrectUnselected) / altCount;
      }

      perQuestion.push({ score });
      total += score;
    }

    grades.push({
      examNumber: r.examNumber,
      studentName: r.studentName,
      cpf: r.cpf,
      total,
      perQuestion
    });
  }

  return {
    nQuestions: opts.answerKey.nQuestions,
    mode: opts.mode,
    answerFormat: opts.answerFormat,
    grades,
    errors
  };
}

