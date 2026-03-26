export default function HomePage() {
  return (
    <main style={{ padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ marginBottom: 8 }}>TalP</h1>
      <p style={{ marginBottom: 0 }}>
        Setup Next.js + Docker pronto. Próximo passo: implementar fluxos de questões, exames,
        geração de provas (PDF/CSV) e correção (strict/partial).
      </p>
      <div style={{ marginTop: 16, display: "flex", gap: 12 }}>
        <a href="/questions">Questões (FR01)</a>
        <a href="/exams">Exames (FR02)</a>
        <a href="/grading">Correção (FR04)</a>
      </div>
    </main>
  );
}

