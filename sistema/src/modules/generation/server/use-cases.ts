import { promises as fs } from "node:fs";
import path from "node:path";
import type { Question } from "@/src/modules/questions/domain/types";
import { QuestionRepository } from "@/src/modules/questions/server/repository";
import { ExamRepository } from "@/src/modules/exams/server/repository";
import { ValidationError, NotFoundError } from "@/src/shared/errors";
import { GenerateExamsInputSchema } from "../domain/validation";
import type { GenerateExamsInput, GenerateExamsResult, GeneratedBatch, GeneratedExam } from "../domain/types";
import { createBatchId } from "./batch-id";
import { ensureDirs, getGenerationPaths, writeJsonAtomic } from "./storage";
import { hash32, mulberry32, shuffle } from "@/src/shared/random";
import { renderExamPdf } from "@/src/modules/pdf/render-exam-pdf";
import { renderAnswerKeyCsv } from "@/src/modules/csv/answer-key";

type LoadedExamContext = {
  examId: string;
  title: string;
  answerFormat: "letters" | "powers_of_two";
  questionIds: string[];
  questionsById: Map<string, Question>;
};

export class GenerationService {
  constructor(private readonly examsRepo: ExamRepository, private readonly questionsRepo: QuestionRepository) {}

  async generate(input: GenerateExamsInput): Promise<GenerateExamsResult> {
    const parsed = GenerateExamsInputSchema.safeParse(input);
    if (!parsed.success) throw new ValidationError("Invalid generation payload", parsed.error.flatten());

    const ctx = await this.loadExamContext(parsed.data.examId);
    const batchId = createBatchId();
    const now = new Date().toISOString();

    const batch: GeneratedBatch = {
      batchId,
      sourceExamId: ctx.examId,
      answerFormat: ctx.answerFormat,
      count: parsed.data.count,
      generatedAt: now,
      header: {
        courseName: parsed.data.courseName,
        instructorName: parsed.data.instructorName,
        date: parsed.data.date
      }
    };

    const paths = getGenerationPaths(batchId);
    await ensureDirs(paths);

    const generatedExams: GeneratedExam[] = [];
    for (let examNumber = 1; examNumber <= parsed.data.count; examNumber++) {
      const seed = hash32(`${batchId}:${examNumber}`);
      const rng = mulberry32(seed);

      const questionOrder = shuffle(ctx.questionIds, rng);
      const questions = questionOrder.map((questionId) => {
        const q = ctx.questionsById.get(questionId);
        if (!q) throw new ValidationError("Some selected questions do not exist", { missingQuestionId: questionId });

        const altIdx = Array.from({ length: q.alternatives.length }, (_, i) => i);
        const qSeed = hash32(`${seed}:${questionId}`);
        const qRng = mulberry32(qSeed);
        const alternativeOrder = shuffle(altIdx, qRng);

        return { questionId, alternativeOrder };
      });

      const generated: GeneratedExam = {
        batchId,
        examNumber,
        sourceExamId: ctx.examId,
        seed,
        generatedAt: now,
        questions
      };

      const pdfBytes = await renderExamPdf({
        batch,
        generatedExam: generated,
        questionsById: ctx.questionsById,
        examTitle: ctx.title
      });
      const pdfPath = path.join(paths.pdfDir, `${examNumber}.pdf`);
      await fs.writeFile(pdfPath, pdfBytes);

      generatedExams.push(generated);
    }

    const csv = renderAnswerKeyCsv({ batch, generatedExams, questionsById: ctx.questionsById });
    await fs.writeFile(paths.answerKeyCsv, csv, "utf8");

    await writeJsonAtomic(paths.batchJson, batch);
    await writeJsonAtomic(paths.generatedExamsJson, generatedExams);

    return {
      batch,
      generatedExams,
      artifacts: {
        answerKeyCsvPath: paths.answerKeyCsv,
        pdfDirPath: paths.pdfDir
      }
    };
  }

  private async loadExamContext(examId: string): Promise<LoadedExamContext> {
    const exam = await this.examsRepo.getById(examId);
    if (!exam) throw new NotFoundError("Exam not found");

    const questions = await this.questionsRepo.list();
    const questionsById = new Map(questions.map((q) => [q.id, q]));

    const missing = exam.questionIds.filter((qid) => !questionsById.has(qid));
    if (missing.length > 0) {
      throw new ValidationError("Exam references missing questions", { missingQuestionIds: missing });
    }

    return {
      examId: exam.id,
      title: exam.title,
      answerFormat: exam.answerFormat,
      questionIds: exam.questionIds,
      questionsById
    };
  }
}

export function getGenerationService() {
  return new GenerationService(new ExamRepository(), new QuestionRepository());
}

