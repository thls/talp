import { z } from "zod";

export const GenerateExamsInputSchema = z.object({
  examId: z.string().trim().min(1, "Exam is required"),
  count: z.number().int().min(1, "Count must be >= 1").max(200, "Count too large"),
  courseName: z.string().trim().min(1, "Course/subject name is required"),
  instructorName: z.string().trim().min(1, "Instructor name is required"),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be yyyy-mm-dd")
});

export type GenerateExamsInputParsed = z.infer<typeof GenerateExamsInputSchema>;

