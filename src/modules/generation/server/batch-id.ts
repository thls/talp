import crypto from "node:crypto";

export function createBatchId(now = new Date()): string {
  const ts = now.toISOString().replace(/[-:]/g, "").replace(/\..+/, "").replace("T", "-");
  const rand = crypto.randomBytes(3).toString("hex");
  return `${ts}-${rand}`;
}

