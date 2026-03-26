import { z } from "zod";

export const AlternativeInputSchema = z.object({
  text: z.string().trim().min(1, "Alternative text is required"),
  isCorrect: z.boolean()
});

export const QuestionCreateInputSchema = z
  .object({
    statement: z.string().trim().min(1, "Statement is required"),
    alternatives: z.array(AlternativeInputSchema).min(1, "At least one alternative is required")
  })
  .superRefine((val, ctx) => {
    const hasCorrect = val.alternatives.some((a) => a.isCorrect);
    if (!hasCorrect) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "At least one alternative must be marked as correct",
        path: ["alternatives"]
      });
    }
  });

export const QuestionUpdateInputSchema = QuestionCreateInputSchema;

export type QuestionCreateInput = z.infer<typeof QuestionCreateInputSchema>;
export type QuestionUpdateInput = z.infer<typeof QuestionUpdateInputSchema>;

