import { promises as fs } from "node:fs";
import path from "node:path";

export type GenerationPaths = {
  rootDir: string; // data/generated/<batchId>
  pdfDir: string; // .../pdf
  metaDir: string; // .../meta
  answerKeyCsv: string; // .../answer-key.csv
  batchJson: string; // .../meta/batch.json
  generatedExamsJson: string; // .../meta/generated-exams.json
};

export function getGenerationPaths(batchId: string): GenerationPaths {
  const root = path.join(process.cwd(), "data", "generated", batchId);
  return {
    rootDir: root,
    pdfDir: path.join(root, "pdf"),
    metaDir: path.join(root, "meta"),
    answerKeyCsv: path.join(root, "answer-key.csv"),
    batchJson: path.join(root, "meta", "batch.json"),
    generatedExamsJson: path.join(root, "meta", "generated-exams.json")
  };
}

export async function ensureDirs(paths: GenerationPaths) {
  await fs.mkdir(paths.pdfDir, { recursive: true });
  await fs.mkdir(paths.metaDir, { recursive: true });
}

export async function writeJsonAtomic(filePath: string, value: unknown) {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  const tmp = `${filePath}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(value, null, 2), "utf8");
  await fs.rename(tmp, filePath);
}

