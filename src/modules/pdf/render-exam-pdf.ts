import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { Question } from "@/src/modules/questions/domain/types";
import type { GeneratedBatch, GeneratedExam } from "@/src/modules/generation/domain/types";

const PAGE_MARGIN = 50;
const LINE_HEIGHT = 14;

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const next = current ? `${current} ${w}` : w;
    if (next.length > maxChars) {
      if (current) lines.push(current);
      current = w;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function letterForIndex(i: number) {
  return String.fromCharCode("A".charCodeAt(0) + i);
}

export async function renderExamPdf(opts: {
  batch: GeneratedBatch;
  generatedExam: GeneratedExam;
  examTitle: string;
  questionsById: Map<string, Question>;
}): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  let page = pdf.addPage();
  let { width, height } = page.getSize();
  let y = height - PAGE_MARGIN;

  function ensureSpace(lines = 1) {
    if (y - lines * LINE_HEIGHT < PAGE_MARGIN) {
      page = pdf.addPage();
      ({ width, height } = page.getSize());
      y = height - PAGE_MARGIN;
    }
  }

  function drawLine(text: string, bold = false, size = 12) {
    ensureSpace(1);
    page.drawText(text, {
      x: PAGE_MARGIN,
      y,
      size,
      font: bold ? fontBold : font,
      color: rgb(0, 0, 0)
    });
    y -= LINE_HEIGHT;
  }

  // Header
  drawLine(opts.batch.header.courseName, true, 16);
  drawLine(`Professor(a): ${opts.batch.header.instructorName}`);
  drawLine(`Data: ${opts.batch.header.date}`);
  drawLine(`Exame: ${opts.examTitle}`);
  y -= LINE_HEIGHT * 0.5;
  drawLine(`Número da prova: ${opts.generatedExam.examNumber}`, true, 12);
  y -= LINE_HEIGHT * 0.5;

  // Body
  const maxChars = Math.max(60, Math.floor((width - PAGE_MARGIN * 2) / 6.2));
  let qn = 1;
  for (const gq of opts.generatedExam.questions) {
    const q = opts.questionsById.get(gq.questionId);
    if (!q) continue;

    ensureSpace(3);
    drawLine(`${qn}. ${q.statement}`, true, 12);

    const stmtLines = wrapText(q.statement, maxChars);
    if (stmtLines.length > 1) {
      // we already printed in one line; for long text just print remaining lines
      for (let i = 1; i < stmtLines.length; i++) drawLine(`   ${stmtLines[i]}`);
    }

    const orderedAlts = gq.alternativeOrder.map((idx) => q.alternatives[idx]!);
    orderedAlts.forEach((alt, i) => {
      const label =
        opts.batch.answerFormat === "letters" ? `${letterForIndex(i)})` : `${2 ** i})`;
      const altLines = wrapText(alt.text, maxChars - 6);
      drawLine(`   ${label} ${altLines[0] ?? ""}`);
      for (let j = 1; j < altLines.length; j++) drawLine(`      ${altLines[j]}`);
    });

    if (opts.batch.answerFormat === "letters") {
      drawLine("   Resposta: (   )", false, 11);
    } else {
      drawLine("   Resposta (soma): ____________", false, 11);
    }
    y -= LINE_HEIGHT * 0.5;
    qn++;
  }

  // Footer / final section
  ensureSpace(6);
  y -= LINE_HEIGHT * 0.5;
  drawLine("Nome do aluno: ________________________________________________", false, 11);
  drawLine("CPF: ___________________________________________________________", false, 11);

  // small footer at bottom right
  page.drawText(`Prova ${opts.generatedExam.examNumber}`, {
    x: width - PAGE_MARGIN - 80,
    y: PAGE_MARGIN - 20,
    size: 10,
    font,
    color: rgb(0.2, 0.2, 0.2)
  });

  return await pdf.save();
}

