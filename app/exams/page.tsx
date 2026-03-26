import Link from "next/link";
import { getExamsService } from "@/src/modules/exams/server/use-cases";

export default async function ExamsListPage() {
  const service = getExamsService();
  const exams = await service.list();

  return (
    <main style={{ padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
        <div>
          <h1 style={{ margin: 0 }}>Exames</h1>
          <p style={{ marginTop: 8, opacity: 0.9 }}>CRUD FR02: criar, editar, listar e excluir exames.</p>
        </div>
        <Link href="/exams/new">Novo exame</Link>
      </div>

      <div style={{ marginTop: 20, display: "grid", gap: 12 }}>
        {exams.length === 0 ? (
          <div style={{ opacity: 0.9 }}>Nenhum exame cadastrado ainda.</div>
        ) : (
          exams.map((e) => (
            <div
              key={e.id}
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
                    {e.title}
                  </div>
                  <small style={{ opacity: 0.9 }}>
                    {e.questionIds.length} questões • formato: {e.answerFormat} • atualizado em{" "}
                    {new Date(e.updatedAt).toLocaleString("pt-BR")}
                  </small>
                </div>
                <div style={{ display: "flex", gap: 10, flexShrink: 0 }}>
                  <Link href={`/exams/${e.id}/edit`}>Editar</Link>
                  <Link href={`/exams/${e.id}/generate`}>Gerar</Link>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}

