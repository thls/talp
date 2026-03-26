"use client";

import { useMemo, useState } from "react";

type AlternativeDraft = { text: string; isCorrect: boolean };

export type QuestionFormInitial = {
  statement: string;
  alternatives: AlternativeDraft[];
};

export function QuestionForm(props: {
  initial?: QuestionFormInitial;
  submitLabel: string;
  onSubmit: (payload: QuestionFormInitial) => Promise<void>;
}) {
  const [statement, setStatement] = useState(props.initial?.statement ?? "");
  const [alternatives, setAlternatives] = useState<AlternativeDraft[]>(
    props.initial?.alternatives ?? [{ text: "", isCorrect: true }]
  );
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit = useMemo(() => {
    if (!statement.trim()) return false;
    if (alternatives.length < 1) return false;
    if (alternatives.some((a) => !a.text.trim())) return false;
    if (!alternatives.some((a) => a.isCorrect)) return false;
    return true;
  }, [statement, alternatives]);

  function updateAlt(idx: number, patch: Partial<AlternativeDraft>) {
    setAlternatives((prev) => prev.map((a, i) => (i === idx ? { ...a, ...patch } : a)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await props.onSubmit({ statement, alternatives });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 16, maxWidth: 900 }}>
      <div style={{ display: "grid", gap: 8 }}>
        <label>
          Enunciado
          <textarea
            value={statement}
            onChange={(e) => setStatement(e.target.value)}
            rows={4}
            style={{ width: "100%", marginTop: 6 }}
            placeholder="Digite o enunciado da questão"
          />
        </label>
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <strong>Alternativas</strong>
          <button
            type="button"
            onClick={() => setAlternatives((prev) => [...prev, { text: "", isCorrect: false }])}
          >
            Adicionar
          </button>
        </div>

        {alternatives.map((alt, idx) => (
          <div
            key={idx}
            style={{
              display: "grid",
              gridTemplateColumns: "1fr auto auto",
              gap: 10,
              alignItems: "center"
            }}
          >
            <input
              value={alt.text}
              onChange={(e) => updateAlt(idx, { text: e.target.value })}
              placeholder={`Alternativa ${idx + 1}`}
            />
            <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <input
                type="checkbox"
                checked={alt.isCorrect}
                onChange={(e) => updateAlt(idx, { isCorrect: e.target.checked })}
              />
              Correta
            </label>
            <button
              type="button"
              onClick={() => setAlternatives((prev) => prev.filter((_, i) => i !== idx))}
              disabled={alternatives.length <= 1}
              title={alternatives.length <= 1 ? "A questão precisa ter pelo menos 1 alternativa" : "Remover alternativa"}
            >
              Remover
            </button>
          </div>
        ))}

        <small style={{ opacity: 0.9 }}>
          Regras: precisa ter pelo menos 1 alternativa e pelo menos 1 marcada como correta.
        </small>
      </div>

      {error ? (
        <div style={{ background: "#3a1620", border: "1px solid #7a1e35", padding: 12 }}>{error}</div>
      ) : null}

      <div style={{ display: "flex", gap: 10 }}>
        <button type="submit" disabled={!canSubmit || isSubmitting}>
          {isSubmitting ? "Salvando..." : props.submitLabel}
        </button>
      </div>
    </form>
  );
}

