import { redirect } from "next/navigation";
import { getQuestionsService } from "@/src/modules/questions/server/use-cases";
import { getExamsService } from "@/src/modules/exams/server/use-cases";
import { ExamForm } from "@/src/modules/exams/ui/ExamForm";

export default async function NewExamPage() {
  const questionsService = getQuestionsService();
  const questions = await questionsService.list();

  async function createExam(payload: { title: string; answerFormat: "letters" | "powers_of_two"; questionIds: string[] }) {
    "use server";
    const examsService = getExamsService();
    await examsService.create(payload);
    redirect("/exams");
  }

  return (
    <main style={{ padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ marginTop: 0 }}>Novo exame</h1>
      <ExamForm
        submitLabel="Criar"
        questions={questions.map((q) => ({ id: q.id, statement: q.statement }))}
        onSubmit={createExam}
      />
    </main>
  );
}

