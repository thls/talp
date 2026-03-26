export type CsvRow = string[];

// CSV simples com suporte a aspas duplas e vírgula como separador.
export function parseCsv(text: string): CsvRow[] {
  const rows: CsvRow[] = [];
  let row: string[] = [];
  let field = "";
  let i = 0;
  let inQuotes = false;

  const pushField = () => {
    row.push(field);
    field = "";
  };
  const pushRow = () => {
    // ignora linha vazia final
    if (row.length === 1 && row[0] === "" && rows.length === 0) return;
    rows.push(row);
    row = [];
  };

  while (i < text.length) {
    const c = text[i]!;

    if (inQuotes) {
      if (c === '"') {
        const next = text[i + 1];
        if (next === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field += c;
      i += 1;
      continue;
    }

    if (c === '"') {
      inQuotes = true;
      i += 1;
      continue;
    }

    if (c === ",") {
      pushField();
      i += 1;
      continue;
    }

    if (c === "\n") {
      pushField();
      pushRow();
      i += 1;
      continue;
    }

    if (c === "\r") {
      // CRLF
      const next = text[i + 1];
      if (next === "\n") {
        pushField();
        pushRow();
        i += 2;
        continue;
      }
      pushField();
      pushRow();
      i += 1;
      continue;
    }

    field += c;
    i += 1;
  }

  pushField();
  if (row.length > 1 || row[0] !== "") pushRow();

  return rows;
}

export function toCsv(rows: CsvRow[]): string {
  const esc = (v: string) => {
    if (v.includes('"') || v.includes(",") || v.includes("\n") || v.includes("\r")) return `"${v.replaceAll('"', '""')}"`;
    return v;
  };
  return rows.map((r) => r.map((c) => esc(c ?? "")).join(",")).join("\n") + "\n";
}

