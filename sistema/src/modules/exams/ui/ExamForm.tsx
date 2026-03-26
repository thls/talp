"use client";

import { useMemo, useState } from "react";

export type ExamFormQuestion = { id: string; statement: string };
export type AnswerFormat = "letters" | "powers_of_two";

export type ExamFormInitial = {
  title: string;
  answerFormat: AnswerFormat;
  questionIds: string[];
};

export function ExamForm(props: {
  questions: ExamFormQuestion[];
  initial?: ExamFormInitial;
  submitLabel: string;
  onSubmit: (payload: ExamFormInitial) => Promise<void>;
}) {
  const [title, setTitle] = useState(props.initial?.title ?? "");
  const [answerFormat, setAnswerFormat] = useState<AnswerFormat>(props.initial?.answerFormat ?? "letters");
  const [questionIds, setQuestionIds] = useState<string[]>(props.initial?.questionIds ?? []);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit = useMemo(() => {
    if (!title.trim()) return false;
    if (questionIds.length < 1) return false;
    return true;
  }, [title, questionIds]);

  function toggleQuestion(id: string) {
    setQuestionIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await props.onSubmit({ title, answerFormat, questionIds });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 16, maxWidth: 900 }}>
      <label style={{ display: "grid", gap: 6 }}>
        Título
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Prova 1" />
      </label>

      <div style={{ display: "grid", gap: 8 }}>
        <strong>Formato de resposta</strong>
        <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input
            type="radio"
            name="answerFormat"
            value="letters"
            checked={answerFormat === "letters"}
            onChange={() => setAnswerFormat("letters")}
          />
          Letras (A, B, C…)
        </label>
        <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input
            type="radio"
            name="answerFormat"
            value="powers_of_two"
            checked={answerFormat === "powers_of_two"}
            onChange={() => setAnswerFormat("powers_of_two")}
          />
          Potências de 2 (1, 2, 4, 8…)
        </label>
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        <strong>Questões</strong>
        {props.questions.length === 0 ? (
          <div style={{ opacity: 0.9 }}>Nenhuma questão cadastrada. Crie questões antes de montar um exame.</div>
        ) : (
          props.questions.map((q) => (
            <label key={q.id} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <input
                type="checkbox"
                checked={questionIds.includes(q.id)}
                onChange={() => toggleQuestion(q.id)}
                style={{ marginTop: 4 }}
              />
              <span style={{ lineHeight: 1.3 }}>{q.statement}</span>
            </label>
          ))
        )}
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

