# read4me

Turn a research paper into a summary split across up to five JPEG cards. Each card has a 60-word maximum. This is a local-first Next.js prototype with no database: the selected PDF is read in the browser, extracted text is sent to a local server route, and the notes can be downloaded as JPEG files. Local development uses Ollama by default, so the model runs on your computer without an OpenRouter key.

## Run locally

1. Install Node.js 20.9 or newer.
2. In this directory, run `npm install`.
3. Install Ollama and download a model, for example `ollama pull gemma4:e2b`.
4. Copy `.env.example` to `.env.local`. The defaults use Ollama at `http://127.0.0.1:11434` with the `gemma4:e2b` model. You can use `gemma4:e4b` for a larger model if your computer has enough memory.
5. Run `npm run dev` and open `http://localhost:3000`.

If Ollama is installed but not running, start the Ollama app (or run `ollama serve` in a terminal). Check installed models with `ollama list`. Set `OLLAMA_MODEL` to the exact installed model name if you choose another model. Ollama's Gemma 4 model tags and sizes are listed in the [Ollama model library](https://ollama.com/library/gemma4).

To switch back to OpenRouter, set `LLM_PROVIDER=openrouter`, then set `OPENROUTER_API_KEY` and `OPENROUTER_MODEL`. The route returns OpenRouter's upstream error detail when available.

## Netlify

For a Netlify deployment, set `LLM_PROVIDER=openrouter` and configure `OPENROUTER_API_KEY` plus `OPENROUTER_MODEL` in the site's environment variables. Netlify cannot access Ollama on your personal computer through `127.0.0.1`; the Ollama mode is for local development unless you provide a securely reachable Ollama host. `netlify.toml` configures the Next.js adapter; no database is used.

## Current limits

- Five cards per paper, with a 90,000-character extracted-text ceiling.
- Text PDFs only. Scanned/image-only documents need OCR, which is not included yet.
- Very long papers may be truncated. The model is instructed to preserve caveats and avoid inventing results, but generated summaries can still be wrong. Verify numbers, methods, and conclusions against the source.
- The demo illustrations are simple vector diagrams. The uploaded paper's figures are not currently extracted or reproduced.
- JPEG cards are rendered locally in the browser at 1200 × 1500 pixels. They are not server-rendered Python images.

## Privacy and cost

PDF bytes are not uploaded to the app's server. In Ollama mode, extracted text is sent to the Ollama service configured by `OLLAMA_BASE_URL`, usually on the same computer. In OpenRouter mode, extracted text is sent to OpenRouter and its selected model provider. Review the provider's data handling before uploading sensitive or unpublished research. No uploads or summaries are persisted by this app.
