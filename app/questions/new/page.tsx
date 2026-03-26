import { redirect } from "next/navigation";
import { QuestionForm } from "@/src/modules/questions/ui/QuestionForm";
import { getQuestionsService } from "@/src/modules/questions/server/use-cases";

export default function NewQuestionPage() {
  async function createQuestion(payload: { statement: string; alternatives: { text: string; isCorrect: boolean }[] }) {
    "use server";
    const service = getQuestionsService();
    await service.create(payload);
    redirect("/questions");
  }

  return (
    <main style={{ padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ marginTop: 0 }}>Nova questão</h1>
      <QuestionForm submitLabel="Criar" onSubmit={createQuestion} />
    </main>
  );
}

