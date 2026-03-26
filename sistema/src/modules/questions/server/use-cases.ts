import type { Question, QuestionId } from "../domain/types";
import { QuestionCreateInputSchema, QuestionUpdateInputSchema } from "../domain/validation";
import type { QuestionCreateInput, QuestionUpdateInput } from "../domain/validation";
import { ValidationError } from "@/src/shared/errors";
import { QuestionRepository } from "./repository";

export class QuestionsService {
  constructor(private readonly repo: QuestionRepository) {}

  async list(): Promise<Question[]> {
    return this.repo.list();
  }

  async getById(id: QuestionId): Promise<Question | null> {
    return this.repo.getById(id);
  }

  async create(input: unknown): Promise<Question> {
    const parsed = QuestionCreateInputSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError("Invalid question payload", parsed.error.flatten());
    }
    return this.repo.create(parsed.data);
  }

  async update(id: QuestionId, input: unknown): Promise<Question> {
    const parsed = QuestionUpdateInputSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError("Invalid question payload", parsed.error.flatten());
    }
    return this.repo.update(id, parsed.data);
  }

  async delete(id: QuestionId): Promise<void> {
    return this.repo.delete(id);
  }
}

export function getQuestionsService() {
  return new QuestionsService(new QuestionRepository());
}

export type { QuestionCreateInput, QuestionUpdateInput };

