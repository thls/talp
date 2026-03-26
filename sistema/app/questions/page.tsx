import Link from "next/link";
import { getQuestionsService } from "@/src/modules/questions/server/use-cases";

export default async function QuestionsListPage() {
  const service = getQuestionsService();
  const questions = await service.list();

  return (
    <main style={{ padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
        <div>
          <h1 style={{ margin: 0 }}>Questões</h1>
          <p style={{ marginTop: 8, opacity: 0.9 }}>CRUD FR01: criar, editar, listar e excluir questões.</p>
        </div>
        <Link href="/questions/new">Nova questão</Link>
      </div>

      <div style={{ marginTop: 20, display: "grid", gap: 12 }}>
        {questions.length === 0 ? (
          <div style={{ opacity: 0.9 }}>Nenhuma questão cadastrada ainda.</div>
        ) : (
          questions.map((q) => (
            <div
              key={q.id}
              style={{
                border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: 8,
                padding: 14,
                background: "rgba(255,255,255,0.03)"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, marginBottom: 6, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {q.statement}
                  </div>
                  <small style={{ opacity: 0.9 }}>
                    {q.alternatives.length} alternativas • atualizado em {new Date(q.updatedAt).toLocaleString("pt-BR")}
                  </small>
                </div>
                <div style={{ display: "flex", gap: 10, flexShrink: 0 }}>
                  <Link href={`/questions/${q.id}/edit`}>Editar</Link>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}

