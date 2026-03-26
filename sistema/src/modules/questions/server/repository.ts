import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { Question, QuestionId } from "../domain/types";
import type { QuestionCreateInput, QuestionUpdateInput } from "../domain/validation";
import { NotFoundError } from "@/src/shared/errors";

type QuestionsFileShape = {
  questions: Question[];
};

const DATA_DIR = path.join(process.cwd(), "data");
const QUESTIONS_PATH = path.join(DATA_DIR, "questions.json");

async function ensureStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(QUESTIONS_PATH);
  } catch {
    const initial: QuestionsFileShape = { questions: [] };
    await fs.writeFile(QUESTIONS_PATH, JSON.stringify(initial, null, 2), "utf8");
  }
}

async function readStore(): Promise<QuestionsFileShape> {
  await ensureStore();
  const raw = await fs.readFile(QUESTIONS_PATH, "utf8");
  const parsed = JSON.parse(raw) as QuestionsFileShape;
  if (!parsed || !Array.isArray(parsed.questions)) return { questions: [] };
  return parsed;
}

async function writeStore(shape: QuestionsFileShape) {
  await ensureStore();
  const tmpPath = `${QUESTIONS_PATH}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(shape, null, 2), "utf8");
  await fs.rename(tmpPath, QUESTIONS_PATH);
}

export class QuestionRepository {
  async list(): Promise<Question[]> {
    const store = await readStore();
    return store.questions.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async getById(id: QuestionId): Promise<Question | null> {
    const store = await readStore();
    return store.questions.find((q) => q.id === id) ?? null;
  }

  async create(input: QuestionCreateInput): Promise<Question> {
    const store = await readStore();
    const now = new Date().toISOString();
    const question: Question = {
      id: crypto.randomUUID(),
      statement: input.statement,
      alternatives: input.alternatives,
      createdAt: now,
      updatedAt: now
    };
    store.questions.push(question);
    await writeStore(store);
    return question;
  }

  async update(id: QuestionId, input: QuestionUpdateInput): Promise<Question> {
    const store = await readStore();
    const idx = store.questions.findIndex((q) => q.id === id);
    if (idx < 0) throw new NotFoundError("Question not found");

    const prev = store.questions[idx]!;
    const next: Question = {
      ...prev,
      statement: input.statement,
      alternatives: input.alternatives,
      updatedAt: new Date().toISOString()
    };
    store.questions[idx] = next;
    await writeStore(store);
    return next;
  }

  async delete(id: QuestionId): Promise<void> {
    const store = await readStore();
    const before = store.questions.length;
    store.questions = store.questions.filter((q) => q.id !== id);
    if (store.questions.length === before) throw new NotFoundError("Question not found");
    await writeStore(store);
  }
}

