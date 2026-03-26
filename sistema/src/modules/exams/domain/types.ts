export type ExamId = string;
export type AnswerFormat = "letters" | "powers_of_two";

export type Exam = {
  id: ExamId;
  title: string;
  answerFormat: AnswerFormat;
  questionIds: string[];
  createdAt: string;
  updatedAt: string;
};

