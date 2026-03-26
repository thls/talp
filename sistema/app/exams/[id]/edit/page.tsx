import { notFound, redirect } from "next/navigation";
import { getExamsService } from "@/src/modules/exams/server/use-cases";
import { getQuestionsService } from "@/src/modules/questions/server/use-cases";
import { ExamForm } from "@/src/modules/exams/ui/ExamForm";

type Props = { params: Promise<{ id: string }> };

export default async function EditExamPage(props: Props) {
  const { id } = await props.params;
  const examsService = getExamsService();
  const exam = await examsService.getById(id);
  if (!exam) notFound();

  const questionsService = getQuestionsService();
  const questions = await questionsService.list();

  async function updateExam(payload: { title: string; answerFormat: "letters" | "powers_of_two"; questionIds: string[] }) {
    "use server";
    const examsService = getExamsService();
    await examsService.update(id, payload);
    redirect("/exams");
  }

  async function deleteExam() {
    "use server";
    const examsService = getExamsService();
    await examsService.delete(id);
    redirect("/exams");
  }

  return (
    <main style={{ padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
        <h1 style={{ marginTop: 0 }}>Editar exame</h1>
        <form action={deleteExam}>
          <button type="submit" style={{ background: "#3a1620", border: "1px solid #7a1e35" }}>
            Excluir
          </button>
        </form>
      </div>

      <ExamForm
        submitLabel="Salvar"
        questions={questions.map((q) => ({ id: q.id, statement: q.statement }))}
        initial={{
          title: exam.title,
          answerFormat: exam.answerFormat,
          questionIds: exam.questionIds
        }}
        onSubmit={updateExam}
      />
    </main>
  );
}

