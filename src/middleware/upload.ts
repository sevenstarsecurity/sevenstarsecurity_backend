import multer from "multer";
import { Request } from "express";

const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

export function coerceFormData(req: Request) {
  if (!req.file) return;
  const body = req.body as Record<string, unknown>;
  for (const key of Object.keys(body)) {
    const val = body[key];
    if (typeof val !== "string") continue;
    if (val === "true") { body[key] = true; continue; }
    if (val === "false") { body[key] = false; continue; }
    if (/^-?\d+(\.\d+)?$/.test(val)) {
      const num = Number(val);
      if (!isNaN(num)) body[key] = num;
    }
  }
}
