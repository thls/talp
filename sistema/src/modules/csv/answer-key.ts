import type { Question } from "@/src/modules/questions/domain/types";
import type { GeneratedBatch, GeneratedExam } from "@/src/modules/generation/domain/types";

function letterForIndex(i: number) {
  return String.fromCharCode("A".charCodeAt(0) + i);
}

function csvEscape(value: string) {
  if (value.includes('"') || value.includes(",") || value.includes("\n") || value.includes("\r")) {
    return `"${value.replaceAll('"', '""')}"`;
  }
  return value;
}

export function renderAnswerKeyCsv(opts: {
  batch: GeneratedBatch;
  generatedExams: GeneratedExam[];
  questionsById: Map<string, Question>;
}): string {
  const nQuestions = opts.generatedExams[0]?.questions.length ?? 0;
  const header = ["examNumber", ...Array.from({ length: nQuestions }, (_, i) => `Q${i + 1}`)];

  const lines: string[] = [];
  lines.push(header.join(","));

  for (const ge of opts.generatedExams) {
    const row: string[] = [];
    row.push(String(ge.examNumber));

    ge.questions.forEach((gq) => {
      const q = opts.questionsById.get(gq.questionId);
      if (!q) {
        row.push("");
        return;
      }

      // correct indices in generated order
      const correctPositions: number[] = [];
      gq.alternativeOrder.forEach((origIdx, genPos) => {
        if (q.alternatives[origIdx]?.isCorrect) correctPositions.push(genPos);
      });

      if (opts.batch.answerFormat === "letters") {
        const letters = correctPositions.map(letterForIndex).join("");
        row.push(csvEscape(letters));
      } else {
        const sum = correctPositions.reduce((acc, p) => acc + 2 ** p, 0);
        row.push(String(sum));
      }
    });

    lines.push(row.join(","));
  }

  return lines.join("\n") + "\n";
}

