import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { Exam, ExamId } from "../domain/types";
import type { ExamCreateInput, ExamUpdateInput } from "../domain/validation";
import { NotFoundError } from "@/src/shared/errors";

type ExamsFileShape = {
  exams: Exam[];
};

const DATA_DIR = path.join(process.cwd(), "data");
const EXAMS_PATH = path.join(DATA_DIR, "exams.json");

async function ensureStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(EXAMS_PATH);
  } catch {
    const initial: ExamsFileShape = { exams: [] };
    await fs.writeFile(EXAMS_PATH, JSON.stringify(initial, null, 2), "utf8");
  }
}

async function readStore(): Promise<ExamsFileShape> {
  await ensureStore();
  const raw = await fs.readFile(EXAMS_PATH, "utf8");
  const parsed = JSON.parse(raw) as ExamsFileShape;
  if (!parsed || !Array.isArray(parsed.exams)) return { exams: [] };
  return parsed;
}

async function writeStore(shape: ExamsFileShape) {
  await ensureStore();
  const tmpPath = `${EXAMS_PATH}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(shape, null, 2), "utf8");
  await fs.rename(tmpPath, EXAMS_PATH);
}

export class ExamRepository {
  async list(): Promise<Exam[]> {
    const store = await readStore();
    return store.exams.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async getById(id: ExamId): Promise<Exam | null> {
    const store = await readStore();
    return store.exams.find((e) => e.id === id) ?? null;
  }

  async create(input: ExamCreateInput): Promise<Exam> {
    const store = await readStore();
    const now = new Date().toISOString();
    const exam: Exam = {
      id: crypto.randomUUID(),
      title: input.title,
      answerFormat: input.answerFormat,
      questionIds: input.questionIds,
      createdAt: now,
      updatedAt: now
    };
    store.exams.push(exam);
    await writeStore(store);
    return exam;
  }

  async update(id: ExamId, input: ExamUpdateInput): Promise<Exam> {
    const store = await readStore();
    const idx = store.exams.findIndex((e) => e.id === id);
    if (idx < 0) throw new NotFoundError("Exam not found");

    const prev = store.exams[idx]!;
    const next: Exam = {
      ...prev,
      title: input.title,
      answerFormat: input.answerFormat,
      questionIds: input.questionIds,
      updatedAt: new Date().toISOString()
    };
    store.exams[idx] = next;
    await writeStore(store);
    return next;
  }

  async delete(id: ExamId): Promise<void> {
    const store = await readStore();
    const before = store.exams.length;
    store.exams = store.exams.filter((e) => e.id !== id);
    if (store.exams.length === before) throw new NotFoundError("Exam not found");
    await writeStore(store);
  }
}

