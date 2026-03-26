export type QuestionId = string;

export type Alternative = {
  text: string;
  isCorrect: boolean;
};

export type Question = {
  id: QuestionId;
  statement: string;
  alternatives: Alternative[];
  createdAt: string;
  updatedAt: string;
};

