import { z } from "zod";

export const AnswerFormatSchema = z.enum(["letters", "powers_of_two"]);

export const ExamCreateInputSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  answerFormat: AnswerFormatSchema,
  questionIds: z.array(z.string().trim().min(1)).min(1, "Select at least one question")
});

export const ExamUpdateInputSchema = ExamCreateInputSchema;

export type ExamCreateInput = z.infer<typeof ExamCreateInputSchema>;
export type ExamUpdateInput = z.infer<typeof ExamUpdateInputSchema>;

