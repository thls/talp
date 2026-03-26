import { promises as fs } from "node:fs";
import path from "node:path";
import Link from "next/link";
import { GradingClient } from "@/src/modules/grading/ui/GradingClient";

async function listBatches(): Promise<string[]> {
  const root = path.join(process.cwd(), "data", "generated");
  try {
    const entries = await fs.readdir(root, { withFileTypes: true });
    return entries.filter((e) => e.isDirectory()).map((e) => e.name).sort().reverse();
  } catch {
    return [];
  }
}

export default async function GradingPage() {
  const batches = await listBatches();

  return (
    <main style={{ padding: 24, fontFamily: "system-ui, sans-serif", maxWidth: 1000 }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
        <div>
          <h1 style={{ marginTop: 0 }}>Correção (FR04)</h1>
          <p style={{ opacity: 0.9, marginTop: 8 }}>
            Envie o CSV de gabarito e o CSV de respostas. Para <strong>partial</strong>, selecione o <strong>batchId</strong> da geração (FR03).
          </p>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <Link href="/exams">Exames</Link>
          <Link href="/questions">Questões</Link>
        </div>
      </div>

      <div style={{ marginTop: 18 }}>
        <GradingClient availableBatches={batches} />
      </div>
    </main>
  );
}

