"use client";

import { useMemo, useState } from "react";
import { toCsv } from "@/src/shared/csv";

type GradeResult = {
  nQuestions: number;
  mode: "strict" | "partial";
  answerFormat: "letters" | "powers_of_two";
  grades: {
    examNumber: number;
    studentName: string;
    cpf: string;
    total: number;
    perQuestion: { score: number }[];
  }[];
  errors: { rowIndex: number; message: string }[];
};

export function GradingClient(props: { availableBatches: string[] }) {
  const [mode, setMode] = useState<"strict" | "partial">("strict");
  const [batchId, setBatchId] = useState<string>("");
  const [answerKeyCsv, setAnswerKeyCsv] = useState<File | null>(null);
  const [responsesCsv, setResponsesCsv] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GradeResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    if (!answerKeyCsv || !responsesCsv) return false;
    if (mode === "partial" && !batchId.trim()) return false;
    return true;
  }, [answerKeyCsv, responsesCsv, mode, batchId]);

  const reportCsv = useMemo(() => {
    if (!result) return null;
    const rows: string[][] = [];
    rows.push(["studentName", "cpf", "examNumber", "total", ...Array.from({ length: result.nQuestions }, (_, i) => `Q${i + 1}`)]);
    for (const g of result.grades) {
      rows.push([
        g.studentName ?? "",
        g.cpf ?? "",
        String(g.examNumber),
        String(g.total),
        ...g.perQuestion.map((q) => String(q.score))
      ]);
    }
    return toCsv(rows);
  }, [result]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const fd = new FormData();
      fd.set("mode", mode);
      if (batchId.trim()) fd.set("batchId", batchId.trim());
      if (answerKeyCsv) fd.set("answerKeyCsv", answerKeyCsv);
      if (responsesCsv) fd.set("responsesCsv", responsesCsv);

      const res = await fetch("/api/grading", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok || !json?.ok) throw new Error(json?.error?.message ?? "Falha ao corrigir");
      setResult(json.data as GradeResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
    } finally {
      setLoading(false);
    }
  }

  function downloadCsv() {
    if (!reportCsv) return;
    const blob = new Blob([reportCsv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "grade-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12, maxWidth: 900 }}>
        <div style={{ display: "grid", gap: 8 }}>
          <strong>Modo de correção</strong>
          <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input type="radio" name="mode" value="strict" checked={mode === "strict"} onChange={() => setMode("strict")} />
            Strict
          </label>
          <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input type="radio" name="mode" value="partial" checked={mode === "partial"} onChange={() => setMode("partial")} />
            Partial (requer batchId do FR03)
          </label>
        </div>

        <label style={{ display: "grid", gap: 6 }}>
          Batch ID (para partial)
          <select value={batchId} onChange={(e) => setBatchId(e.target.value)} disabled={mode !== "partial"}>
            <option value="">Selecione…</option>
            {props.availableBatches.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: "grid", gap: 6 }}>
          Answer key CSV (FR04.1)
          <input type="file" accept=".csv,text/csv" onChange={(e) => setAnswerKeyCsv(e.target.files?.[0] ?? null)} />
        </label>

        <label style={{ display: "grid", gap: 6 }}>
          Student responses CSV (FR04.2)
          <input type="file" accept=".csv,text/csv" onChange={(e) => setResponsesCsv(e.target.files?.[0] ?? null)} />
        </label>

        <button type="submit" disabled={!canSubmit || loading}>
          {loading ? "Corrigindo..." : "Corrigir"}
        </button>
      </form>

      {error ? <div style={{ background: "#3a1620", border: "1px solid #7a1e35", padding: 12 }}>{error}</div> : null}

      {result ? (
        <div style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
            <div>
              <strong>Resultados</strong>{" "}
              <span style={{ opacity: 0.9 }}>
                ({result.mode}, formato: {result.answerFormat})
              </span>
            </div>
            <button type="button" onClick={downloadCsv} disabled={!reportCsv}>
              Baixar relatório (CSV)
            </button>
          </div>

          {result.errors.length ? (
            <details>
              <summary>Erros/avisos ({result.errors.length})</summary>
              <ul>
                {result.errors.slice(0, 50).map((e, i) => (
                  <li key={i}>
                    {e.rowIndex > 0 ? `Linha ${e.rowIndex}: ` : ""}{e.message}
                  </li>
                ))}
              </ul>
            </details>
          ) : null}

          <div style={{ overflowX: "auto" }}>
            <table style={{ borderCollapse: "collapse", width: "100%" }}>
              <thead>
                <tr>
                  <th style={{ textAlign: "left", borderBottom: "1px solid rgba(255,255,255,0.2)", padding: "6px 8px" }}>Aluno</th>
                  <th style={{ textAlign: "left", borderBottom: "1px solid rgba(255,255,255,0.2)", padding: "6px 8px" }}>CPF</th>
                  <th style={{ textAlign: "right", borderBottom: "1px solid rgba(255,255,255,0.2)", padding: "6px 8px" }}>Prova</th>
                  <th style={{ textAlign: "right", borderBottom: "1px solid rgba(255,255,255,0.2)", padding: "6px 8px" }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {result.grades.map((g, idx) => (
                  <tr key={idx}>
                    <td style={{ borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "6px 8px" }}>{g.studentName || "(sem nome)"}</td>
                    <td style={{ borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "6px 8px" }}>{g.cpf || "-"}</td>
                    <td style={{ borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "6px 8px", textAlign: "right" }}>{g.examNumber}</td>
                    <td style={{ borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "6px 8px", textAlign: "right" }}>{g.total.toFixed(3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}

