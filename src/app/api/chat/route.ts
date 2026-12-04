import OpenAI from "openai";
import { NextRequest } from "next/server";

export const runtime = "nodejs";
export async function POST(req: NextRequest) {
  if (!process.env.OPENAI_API_KEY) return new Response("OPENAI_API_KEY is not configured. Add it to .env.local.", { status: 500 });
  try {
    const { messages, agent } = await req.json();
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL: "https://api.groq.com/openai/v1", });
    const system = agent === "Research"
      ? "You are a careful research assistant. Structure answers with findings, assumptions, and sources to verify. Never invent citations."
      : agent === "Document Analyst"
      ? "You are an expert document analyst. Extract key points, summarize clearly, identify risks, and answer only from provided content when asked."
      : "You are a helpful, concise AI assistant. Use Markdown and explain technical topics with practical examples.";
    const stream = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "openai/gpt-oss-120b",
      stream: true,
      messages: [{ role: "system", content: system }, ...messages.slice(-20)]
    });
    const encoder = new TextEncoder();
    const body = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const token = chunk.choices[0]?.delta?.content;
            if (token) controller.enqueue(encoder.encode(token));
          }
          controller.close();
        } catch (e) { controller.error(e); }
      }
    });
    return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache, no-transform", "X-Content-Type-Options": "nosniff" } });
  } catch (error) {
    return new Response(error instanceof Error ? error.message : "Unable to process chat request.", { status: 500 });
  }
}