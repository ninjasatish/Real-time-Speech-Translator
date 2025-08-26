# Speech Translator

Real-time speech-to-translation web app with low latency. It streams speech from the browser, detects pause boundaries, translates only new segments, and renders language-aware punctuation per segment.

## High-Level Design (HLD)
- Client (Next.js + React):
  - Web Speech live recognition (interim + final) for immediate UI feedback.
  - Heuristics: punctuation/silence-based commits; debounce for interim; client cache for repeated segments.
  - Per-segment translation: only new text after a pause is translated and appended.
  - Latency metrics: last and average translation latency displayed in the header.
- Server (API routes):
  - Translation: Google Gemini models via `@google/generative-ai`.
  - Optional STT endpoint: Groq Whisper (`whisper-large-v3`) via `groq-sdk` for server-side audio transcription.
- State/Context: global app state (recording, transcript entries, settings, latency), configurable `silenceCommitMs`, and selectable translation model.

## Models Used
- Translation (Gemini):
  - `gemini-2.5-flash-lite` (default, fastest)
  - `gemini-1.5-flash`
  - `gemini-2.5-flash`
  - `gemini-2.5-pro` (highest quality)
- Speech-to-Text (optional server route):
  - Groq Whisper `whisper-large-v3`
- Browser STT (primary live mode):
  - Web Speech API (no server round-trip for interim results)

## Latency
- Current implementation reduces latency via:
  - Per-segment translation (only new text sent)
  - Debounced interim requests and silence/punctuation commit
  - Aborting stale requests and client-side caching
  - Configurable `silenceCommitMs` (default 100 ms in settings)
- Typical measured translation latency (header shows live metrics):
  - Gemini 2.5 Flash Lite: ~250–600 ms/segment
  - Gemini 2.5 Flash: ~350–800 ms/segment
  - Gemini 2.5 Pro: ~700–1500 ms/segment
- Best speed/quality trade-off: `gemini-2.5-flash-lite` (fastest); best quality: `gemini-2.5-pro`.

## Tech Stack
- Framework: Next.js 14 (App Router), React 18, TypeScript
- Styling: Tailwind CSS
- Translation: Google Gemini (`@google/generative-ai`)
- STT (server option): Groq SDK (`groq-sdk`) with Whisper
- STT (primary live): Web Speech API (browser)

## Setup
1) Install deps:
```
npm install
```
2) Env vars (create `.env.local`):
```
GOOGLE_API_KEY=your_gemini_key
GROQ_API_KEY=your_groq_key   # only needed for /api/stt
```
3) Dev:
```
npm run dev
```
4) Build/Start:
```
npm run build
npm start
```

## Deployment
- Vercel is recommended (Next.js API routes supported). Set `GOOGLE_API_KEY` (and optionally `GROQ_API_KEY`) in project environment variables.

## Notes
- Model selection is available in the sidebar UI and in Settings. The backend uses the chosen model per request.
- Per-language punctuation/orthography handled via `ensureTerminalPunctuation`.
