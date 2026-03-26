import type { Exam, ExamId } from "../domain/types";
import { ExamCreateInputSchema, ExamUpdateInputSchema } from "../domain/validation";
import { ValidationError } from "@/src/shared/errors";
import { ExamRepository } from "./repository";
import { QuestionRepository } from "@/src/modules/questions/server/repository";

export class ExamsService {
  constructor(private readonly repo: ExamRepository, private readonly questionsRepo: QuestionRepository) {}

  async list(): Promise<Exam[]> {
    return this.repo.list();
  }

  async getById(id: ExamId): Promise<Exam | null> {
    return this.repo.getById(id);
  }

  async create(input: unknown): Promise<Exam> {
    const parsed = ExamCreateInputSchema.safeParse(input);
    if (!parsed.success) throw new ValidationError("Invalid exam payload", parsed.error.flatten());
    await this.assertQuestionsExist(parsed.data.questionIds);
    return this.repo.create(parsed.data);
  }

  async update(id: ExamId, input: unknown): Promise<Exam> {
    const parsed = ExamUpdateInputSchema.safeParse(input);
    if (!parsed.success) throw new ValidationError("Invalid exam payload", parsed.error.flatten());
    await this.assertQuestionsExist(parsed.data.questionIds);
    return this.repo.update(id, parsed.data);
  }

  async delete(id: ExamId): Promise<void> {
    return this.repo.delete(id);
  }

  private async assertQuestionsExist(questionIds: string[]) {
    const all = await this.questionsRepo.list();
    const set = new Set(all.map((q) => q.id));
    const missing = questionIds.filter((id) => !set.has(id));
    if (missing.length > 0) {
      throw new ValidationError("Some selected questions do not exist", { missingQuestionIds: missing });
    }
  }
}

export function getExamsService() {
  return new ExamsService(new ExamRepository(), new QuestionRepository());
}

