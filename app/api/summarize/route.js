export const runtime = "nodejs";
export const maxDuration = 60;

const cardResponseSchema = {
  type: "object",
  required: ["cards"],
  properties: {
    cards: {
      type: "array",
      minItems: 5,
      maxItems: 5,
      items: {
        type: "object",
        required: ["section", "insight"],
        properties: {
          section: { type: "string" },
          insight: { type: "string" },
        },
      },
    },
  },
};

const systemPrompt = `Summarize the PDF's meaning in plain language. Paraphrase; do not copy source sentences. Ignore the bibliography, citations, and reference titles.

Write one connected summary as exactly five cards in source order. Each card continues from the previous card with new information. Use a short topic label and a 35-50 word paragraph; never exceed 60 words per card. Keep important evidence and qualifications. Do not repeat points or list references.

Example: Source: "Later help tends to work less well and cost more than early support." Summary: "Early support is presented as more effective and less costly than waiting to help vulnerable children later."

Return only JSON: {"cards":[{"section":"CONTEXT","insight":"Plain-language explanation."}]}. Return exactly five cards and no extra commentary.`;

const makeUserPrompt = (filename, text) =>
  `Read this PDF, understand the main ideas, then explain them in plain language across exactly five UI cards. Make the cards consecutive parts of one summary, 35-50 words each and never over 60 words. Do not copy wording or include references. Return only the required JSON. Filename: ${String(filename || "uploaded document").slice(0, 200)}\n\nPDF text:\n${text}`;

const compactInsight = (insight) => {
  const text = String(insight).replace(/\s+/g, " ").trim();
  const words = text.split(" ").filter(Boolean);
  if (words.length <= 60) return text;

  const first60Words = words.slice(0, 60).join(" ");
  const lastSentenceEnd = Math.max(
    first60Words.lastIndexOf(". "),
    first60Words.lastIndexOf("! "),
    first60Words.lastIndexOf("? "),
  );

  if (lastSentenceEnd > first60Words.length * 0.65) {
    return first60Words.slice(0, lastSentenceEnd + 1);
  }

  return `${first60Words.replace(/[,:;.!?]+$/, "")}…`;
};

const splitInsightIntoCards = (insight, firstSection, startIndex) => {
  const sentences = String(insight).match(/[^.!?]+[.!?]?/g) || [];
  const chunks = [];
  let currentWords = [];

  const finishChunk = () => {
    if (!currentWords.length) return;
    chunks.push(currentWords.join(" "));
    currentWords = [];
  };

  for (const sentence of sentences) {
    let sentenceWords = sentence.trim().split(/\s+/).filter(Boolean);
    if (!sentenceWords.length) continue;

    if (sentenceWords.length > 60) {
      finishChunk();
      while (sentenceWords.length > 40) {
        chunks.push(sentenceWords.splice(0, 40).join(" "));
      }
    }

    if (
      currentWords.length &&
      currentWords.length + sentenceWords.length > 45
    ) {
      finishChunk();
    }
    currentWords.push(...sentenceWords);
    if (currentWords.length >= 45) finishChunk();
  }

  finishChunk();

  return chunks.slice(0, 5).map((chunk, index) => ({
    section:
      index === 0 && firstSection
        ? String(firstSection).trim().slice(0, 40)
        : `KEY POINT ${String(startIndex + index + 1).padStart(2, "0")}`,
    insight: compactInsight(chunk),
  }));
};

const isReferenceEntry = (text) =>
  /^\s*\d+[.)]\s+[A-Z][^.!?]{0,110}(?:\b(?:19|20)\d{2}\s*[;:.)]|\b(?:journal|lancet|pediatrics|doi)\b)/i.test(
    text,
  ) || /\b(?:19|20)\d{2}\s*;\s*\d+\s*[:;]/i.test(text);

const removeReferenceSection = (text) => {
  const source = String(text || "");
  const referenceHeading = /\b(?:references|bibliography|works cited)\s*:/gi;
  let lastHeading = -1;
  let match;

  while ((match = referenceHeading.exec(source)) !== null) {
    lastHeading = match.index;
  }

  if (lastHeading > source.length * 0.4) {
    return source.slice(0, lastHeading).trim();
  }

  return source;
};

const contentToText = (content) => {
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === "string" ? part : part?.text || ""))
      .join("\n")
      .trim();
  }
  return "";
};

const parseJsonResponse = (text) => {
  const cleaned = text.replace(/```(?:json)?/gi, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace < 0 || lastBrace <= firstBrace) return null;
    try {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    } catch {
      return null;
    }
  }
};

const parseCards = (content) => {
  const rawText = contentToText(content);
  const parsed = parseJsonResponse(rawText);
  const suppliedCards = Array.isArray(parsed?.cards)
    ? parsed.cards
    : Array.isArray(parsed?.slides)
      ? parsed.slides
      : [];
  const sourceCards = suppliedCards.length
    ? suppliedCards
    : typeof parsed?.summary === "string"
      ? [{ section: parsed.section || "SUMMARY", insight: parsed.summary }]
      : typeof parsed?.text === "string"
        ? [{ section: parsed.section || "SUMMARY", insight: parsed.text }]
        : rawText &&
            !/could not produce|not enough information|cannot answer/i.test(
              rawText,
            )
          ? [{ section: "SUMMARY", insight: rawText }]
          : [];

  const uniqueCards = [];
  const uniquePointWords = [];

  for (const card of sourceCards) {
    const section =
      card.section || card.type || card.title || card.heading || "SUMMARY";
    const insight =
      card.insight || card.summary || card.body || card.content || card.text;
    if (typeof insight !== "string" || !insight.trim()) continue;

    const cardParts = splitInsightIntoCards(
      insight,
      section,
      uniqueCards.length,
    );
    for (const compactCard of cardParts) {
      const meaningfulWords =
        compactCard.insight.match(/[A-Za-z][A-Za-z'-]*/g) || [];
      if (meaningfulWords.length < 8 || isReferenceEntry(compactCard.insight))
        continue;

      const words = new Set(
        compactCard.insight.toLowerCase().match(/[a-z0-9]{3,}/g) || [],
      );
      const isDuplicate = uniquePointWords.some((existingWords) => {
        const sharedWords = [...words].filter((word) =>
          existingWords.has(word),
        ).length;
        const overlap =
          sharedWords / Math.max(1, Math.min(words.size, existingWords.size));
        return overlap > 0.65;
      });

      if (!isDuplicate) {
        uniqueCards.push(compactCard);
        uniquePointWords.push(words);
      }
      if (uniqueCards.length === 5) break;
    }
    if (uniqueCards.length === 5) break;
  }

  if (uniqueCards.length === 0) {
    const responseHint = rawText
      ? ` Model reply: ${rawText.slice(0, 180)}`
      : "";
    throw new Error(
      `OpenRouter returned no usable summary cards.${responseHint}`,
    );
  }

  return uniqueCards;
};

const requestOllama = async (model, filename, text) => {
  const baseUrl = (
    process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434"
  ).replace(/\/$/, "");
  let response;

  try {
    response = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        stream: false,
        format: cardResponseSchema,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: makeUserPrompt(filename, text) },
        ],
        options: { temperature: 0.25, num_predict: 2200 },
      }),
      signal: AbortSignal.timeout(180000),
    });
  } catch (error) {
    if (error.name === "TimeoutError") {
      throw new Error(
        "Ollama took too long to answer. Try a smaller local model or a shorter paper.",
      );
    }

    throw new Error(
      `Could not connect to Ollama at ${baseUrl}. Start Ollama and check OLLAMA_BASE_URL.`,
    );
  }

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.error || `Ollama returned HTTP ${response.status}.`);
  }

  return parseCards(result.message?.content);
};

const requestOpenRouter = async (model, filename, text) => {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("Set OPENROUTER_API_KEY to use the OpenRouter provider.");
  }

  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer":
          process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
        "X-Title": "read4me",
      },
      body: JSON.stringify({
        model,
        temperature: 0.25,
        max_tokens: 2200,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: makeUserPrompt(filename, text) },
        ],
      }),
    },
  );

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const providerDetails = result.error?.metadata?.raw;
    throw new Error(
      providerDetails ||
        result.error?.message ||
        `OpenRouter returned HTTP ${response.status}.`,
    );
  }

  return parseCards(result.choices?.[0]?.message?.content);
};

export const POST = async (request) => {
  try {
    const { text, filename } = await request.json();
    if (!text || typeof text !== "string") {
      return Response.json(
        { error: "No paper text received." },
        { status: 400 },
      );
    }
    if (text.length > 90000) {
      return Response.json(
        {
          error:
            "This paper is too long for this prototype. Try a shorter or text-extracted PDF.",
        },
        { status: 413 },
      );
    }
    const documentText = removeReferenceSection(text);

    const provider = (process.env.LLM_PROVIDER || "ollama").toLowerCase();
    const model =
      provider === "ollama"
        ? process.env.OLLAMA_MODEL || "nemotron-3-super-120b-a12b"
        : process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash-lite";

    if (provider !== "ollama" && provider !== "openrouter") {
      return Response.json(
        {
          error: `Unsupported LLM_PROVIDER "${provider}". Choose "ollama" or "openrouter".`,
        },
        { status: 500 },
      );
    }

    const cards =
      provider === "ollama"
        ? await requestOllama(model, filename, documentText)
        : await requestOpenRouter(model, filename, documentText);

    return Response.json({ cards, model, provider });
  } catch (error) {
    return Response.json(
      { error: error.message || "Request failed." },
      { status: 502 },
    );
  }
};
