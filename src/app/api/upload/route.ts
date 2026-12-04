import { NextRequest } from "next/server";
export const runtime = "nodejs";
const MAX_BYTES = 10 * 1024 * 1024;
export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return Response.json({ error: "No file provided." }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "File exceeds the 10 MB limit." }, { status: 413 });
  const allowed = ["application/pdf","text/plain","text/markdown","text/csv","application/json"];
  if (!allowed.includes(file.type) && !/\\.(pdf|txt|md|csv|json)$/i.test(file.name))
    return Response.json({ error: "Supported formats: PDF, TXT, Markdown, CSV and JSON." }, { status: 415 });
  // Text formats are extracted here. Add a PDF parser (e.g. pdf-parse) for PDF extraction.
  const text = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
    ? `[PDF uploaded: ${file.name}. Connect a PDF extraction library to read its pages.]`
    : await file.text();
  return Response.json({ name: file.name, size: file.size, text: text.slice(0, 60000) });
}