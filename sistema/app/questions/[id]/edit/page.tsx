import { notFound, redirect } from "next/navigation";
import { getQuestionsService } from "@/src/modules/questions/server/use-cases";
import { QuestionForm } from "@/src/modules/questions/ui/QuestionForm";

type Props = { params: Promise<{ id: string }> };

export default async function EditQuestionPage(props: Props) {
  const { id } = await props.params;
  const service = getQuestionsService();
  const q = await service.getById(id);
  if (!q) notFound();

  async function updateQuestion(payload: { statement: string; alternatives: { text: string; isCorrect: boolean }[] }) {
    "use server";
    const service = getQuestionsService();
    await service.update(id, payload);
    redirect("/questions");
  }

  async function deleteQuestion() {
    "use server";
    const service = getQuestionsService();
    await service.delete(id);
    redirect("/questions");
  }

  return (
    <main style={{ padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
        <h1 style={{ marginTop: 0 }}>Editar questão</h1>
        <form action={deleteQuestion}>
          <button type="submit" style={{ background: "#3a1620", border: "1px solid #7a1e35" }}>
            Excluir
          </button>
        </form>
      </div>
      <QuestionForm
        submitLabel="Salvar"
        initial={{ statement: q.statement, alternatives: q.alternatives }}
        onSubmit={updateQuestion}
      />
    </main>
  );
}

