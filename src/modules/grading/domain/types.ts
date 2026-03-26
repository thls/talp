export type GradingMode = "strict" | "partial";

export type AnswerFormat = "letters" | "powers_of_two";

export type AnswerKey = {
  nQuestions: number;
  byExamNumber: Map<number, string[]>; // Q1..QN raw cells
};

export type StudentResponse = {
  examNumber: number;
  studentName: string;
  cpf: string;
  answers: string[]; // Q1..QN raw cells
};

export type QuestionGrade = {
  score: number; // 0..1
};

export type StudentGrade = {
  examNumber: number;
  studentName: string;
  cpf: string;
  total: number; // soma dos scores (0..N)
  perQuestion: QuestionGrade[];
};

export type GradeResult = {
  nQuestions: number;
  mode: GradingMode;
  answerFormat: AnswerFormat;
  grades: StudentGrade[];
  errors: {
    rowIndex: number; // 1-based (inclui header = 1)
    message: string;
  }[];
};

