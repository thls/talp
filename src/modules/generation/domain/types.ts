import type { AnswerFormat } from "@/src/modules/exams/domain/types";

export type GenerateExamsInput = {
  examId: string;
  count: number;
  courseName: string;
  instructorName: string;
  date: string; // yyyy-mm-dd (normalizado na borda)
};

export type GeneratedExamQuestion = {
  questionId: string;
  alternativeOrder: number[]; // índices na ordem gerada
};

export type GeneratedExam = {
  batchId: string;
  examNumber: number;
  sourceExamId: string;
  seed: number;
  generatedAt: string;
  questions: GeneratedExamQuestion[];
};

export type GeneratedBatch = {
  batchId: string;
  sourceExamId: string;
  answerFormat: AnswerFormat;
  count: number;
  generatedAt: string;
  header: {
    courseName: string;
    instructorName: string;
    date: string;
  };
};

export type GenerateExamsResult = {
  batch: GeneratedBatch;
  generatedExams: GeneratedExam[];
  artifacts: {
    answerKeyCsvPath: string;
    pdfDirPath: string;
  };
};

