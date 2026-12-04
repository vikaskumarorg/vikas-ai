# Astra AI — Next.js Agent Workspace

A starter application with a responsive conversational UI, streaming LLM responses, agent modes, persistent local conversation threads, and document upload/context injection.

## Requirements
- Node.js 18.17+
- OpenAI API key

## Run locally
1. Extract this project and open the folder.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Set `OPENAI_API_KEY` in `.env.local` (optionally set `OPENAI_MODEL`).
5. Run `npm run dev` and open http://localhost:3000.

## Features
- Next.js App Router + React + TypeScript
- Streaming chat responses from the server route
- Assistant, Research, and Document Analyst system prompts
- Conversation threads saved in browser localStorage
- Upload PDF/TXT/Markdown/CSV/JSON files; extracted text is included as model context
- Responsive desktop/mobile layout and Markdown rendering

## Important implementation notes
- The upload route currently reads text-based files. PDF uploads are accepted but return a placeholder until a PDF extraction library is connected. Add a parser such as `pdf-parse` or use a managed document-processing service.
- Uploaded content is sent to the model as context. Do not use this demo with confidential files until you add authentication, authorization, encryption, retention controls, malware scanning, and appropriate data handling.
- Threads are stored in localStorage, not a shared database. For production, persist users, threads, and messages in PostgreSQL and enforce ownership on every API request.
- The chat API uses OpenAI Chat Completions streaming. Swap the provider adapter to connect another LLM or agent orchestration service.
- For images/audio/video, add dedicated processing pipelines (vision model input, transcription, OCR, object storage, background jobs) rather than treating binary files as text.

## Suggested production architecture
Browser UI → Next.js API/BFF → Auth + thread service → LLM/Agent provider
                                  ↘ file validation → object storage → extraction/OCR/transcription workers
PostgreSQL stores users, threads, messages, agent runs, and file metadata. Use SSE/WebSocket for run status and token streaming.
