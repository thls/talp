import Link from "next/link";
import { promises as fs } from "node:fs";
import { notFound } from "next/navigation";
import { getGenerationPaths } from "@/src/modules/generation/server/storage";
import type { GeneratedBatch, GeneratedExam } from "@/src/modules/generation/domain/types";

type Props = { params: Promise<{ batchId: string }> };

export default async function GeneratedBatchPage(props: Props) {
  const { batchId } = await props.params;
  const paths = getGenerationPaths(batchId);

  let batch: GeneratedBatch;
  let generatedExams: GeneratedExam[];
  try {
    batch = JSON.parse(await fs.readFile(paths.batchJson, "utf8")) as GeneratedBatch;
    generatedExams = JSON.parse(await fs.readFile(paths.generatedExamsJson, "utf8")) as GeneratedExam[];
  } catch {
    notFound();
  }

  return (
    <main style={{ padding: 24, fontFamily: "system-ui, sans-serif", maxWidth: 1000 }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
        <div>
          <h1 style={{ marginTop: 0 }}>Geração concluída</h1>
          <p style={{ opacity: 0.9, marginTop: 8 }}>
            Batch: <strong>{batch.batchId}</strong> • {batch.count} provas • formato: <strong>{batch.answerFormat}</strong>
          </p>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <Link href="/exams">Exames</Link>
          <Link href="/questions">Questões</Link>
        </div>
      </div>

      <div style={{ marginTop: 18, display: "grid", gap: 8 }}>
        <a href={`/api/generated/${batchId}/zip`} style={{ fontWeight: 700 }}>
          Baixar tudo (ZIP)
        </a>
        <a href={`/api/generated/${batchId}/answer-key`} style={{ fontWeight: 600 }}>
          Baixar gabarito (CSV)
        </a>
        <small style={{ opacity: 0.9 }}>
          Cabeçalho: {batch.header.courseName} • {batch.header.instructorName} • {batch.header.date}
        </small>
      </div>

      <h2 style={{ marginTop: 24 }}>PDFs</h2>
      <div style={{ display: "grid", gap: 10 }}>
        {generatedExams.map((ge) => (
          <div key={ge.examNumber} style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
            <div style={{ opacity: 0.9 }}>Prova #{ge.examNumber}</div>
            <a href={`/api/generated/${batchId}/pdf/${ge.examNumber}`}>Baixar PDF</a>
          </div>
        ))}
      </div>
    </main>
  );
}

