import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getExamsService } from "@/src/modules/exams/server/use-cases";
import { getGenerationService } from "@/src/modules/generation/server/use-cases";

type Props = { params: Promise<{ id: string }> };

export default async function GenerateExamPage(props: Props) {
  const { id } = await props.params;
  const examsService = getExamsService();
  const exam = await examsService.getById(id);
  if (!exam) notFound();

  async function generate(formData: FormData) {
    "use server";
    const count = Number(formData.get("count"));
    const courseName = String(formData.get("courseName") ?? "");
    const instructorName = String(formData.get("instructorName") ?? "");
    const date = String(formData.get("date") ?? "");

    const generation = getGenerationService();
    const result = await generation.generate({
      examId: id,
      count,
      courseName,
      instructorName,
      date
    });

    redirect(`/generated/${result.batch.batchId}`);
  }

  return (
    <main style={{ padding: 24, fontFamily: "system-ui, sans-serif", maxWidth: 900 }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
        <div>
          <h1 style={{ marginTop: 0 }}>Gerar provas</h1>
          <p style={{ opacity: 0.9, marginTop: 8 }}>
            Exame: <strong>{exam.title}</strong> • formato: <strong>{exam.answerFormat}</strong> • {exam.questionIds.length} questões
          </p>
        </div>
        <Link href="/exams">Voltar</Link>
      </div>

      <form action={generate} style={{ display: "grid", gap: 14, marginTop: 18 }}>
        <label style={{ display: "grid", gap: 6 }}>
          Curso/Disciplina
          <input name="courseName" placeholder="Ex.: Matemática" required />
        </label>

        <label style={{ display: "grid", gap: 6 }}>
          Professor(a)
          <input name="instructorName" placeholder="Ex.: Prof. Silva" required />
        </label>

        <label style={{ display: "grid", gap: 6 }}>
          Data
          <input name="date" type="date" required />
        </label>

        <label style={{ display: "grid", gap: 6 }}>
          Quantidade de provas
          <input name="count" type="number" min={1} max={200} defaultValue={1} required />
        </label>

        <button type="submit">Gerar PDF + CSV</button>
      </form>
    </main>
  );
}

