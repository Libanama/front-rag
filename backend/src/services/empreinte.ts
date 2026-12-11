import { createHash, hash } from "node:crypto";

export function calculerEmpreinte(buffer: Buffer): string {
  return createHash("sha256").update(buffer).digest("hex");
}
