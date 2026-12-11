import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface PreviousChapterInput {
  chapterNumber: number;
  titleEn: string;
  summaryEn: string;
  chosenOptionEn?: string;
}

interface StoryChapterRequest {
  theme: string;
  customPrompt?: string;
  previousChapters?: PreviousChapterInput[];
  chosenOption?: {
    en: string;
    ro: string;
  };
  shouldConclude?: boolean;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the server environment.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const chapterResponseSchema = {
  type: Type.OBJECT,
  properties: {
    storyTitleEn: {
      type: Type.STRING,
      description: "Warm fairytale title in English.",
    },
    storyTitleRo: {
      type: Type.STRING,
      description: "Corresponding fairytale title in authentic Romanian.",
    },
    chapterTitleEn: {
      type: Type.STRING,
      description: "Short evocative chapter title in English (3-7 words).",
    },
    chapterTitleRo: {
      type: Type.STRING,
      description: "Corresponding chapter title in Romanian (3-7 words).",
    },
    paragraphs: {
      type: Type.ARRAY,
      description:
        "3 to 4 gentle, lyrical storybook paragraphs told in Bunica's affectionate voice, each with matching English and Romanian translations.",
      items: {
        type: Type.OBJECT,
        properties: {
          en: {
            type: Type.STRING,
            description: "Paragraph text in warm, poetic English suitable for children ages 5-10 and families.",
          },
          ro: {
            type: Type.STRING,
            description: "Natural, expressive Romanian translation of the same paragraph using rich traditional Moldovan storytelling phrasing.",
          },
        },
        required: ["en", "ro"],
      },
    },
    bunicaWhisper: {
      type: Type.OBJECT,
      description: "A short, loving one-sentence aside or folkloric reflection from Bunica to the little boy listening on the rug.",
      properties: {
        en: { type: Type.STRING },
        ro: { type: Type.STRING },
      },
      required: ["en", "ro"],
    },
    folkloreWord: {
      type: Type.OBJECT,
      description: "One charming traditional Moldovan/Romanian word or motif featured in this chapter, with a child-friendly explanation.",
      properties: {
        wordRo: { type: Type.STRING },
        meaningEn: { type: Type.STRING },
        meaningRo: { type: Type.STRING },
      },
      required: ["wordRo", "meaningEn", "meaningRo"],
    },
    isEnding: {
      type: Type.BOOLEAN,
      description: "True if this chapter gracefully concludes the fairy tale with a comforting moral; false if choices remain.",
    },
    choices: {
      type: Type.ARRAY,
      description:
        "If isEnding is false, provide exactly 3 whimsical, child-friendly choices for what happens next. If isEnding is true, return an empty array.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          en: { type: Type.STRING, description: "Short action choice in English (under 12 words)." },
          ro: { type: Type.STRING, description: "Matching short action choice in Romanian." },
          teaserEn: { type: Type.STRING, description: "A 4-8 word gentle hint in English." },
          teaserRo: { type: Type.STRING, description: "A 4-8 word gentle hint in Romanian." },
        },
        required: ["id", "en", "ro", "teaserEn", "teaserRo"],
      },
    },
  },
  required: [
    "storyTitleEn",
    "storyTitleRo",
    "chapterTitleEn",
    "chapterTitleRo",
    "paragraphs",
    "bunicaWhisper",
    "folkloreWord",
    "isEnding",
    "choices",
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/story/chapter", async (req, res) => {
    try {
      const body = req.body as StoryChapterRequest;
      const theme = typeof body.theme === "string" ? body.theme.trim() : "";
      const customPrompt = typeof body.customPrompt === "string" ? body.customPrompt.trim() : "";
      const previousChapters = Array.isArray(body.previousChapters) ? body.previousChapters : [];
      const chosenOption = body.chosenOption;
      const shouldConclude = Boolean(body.shouldConclude);

      if (!theme && !customPrompt) {
        res.status(400).json({ error: "Please select a folklore theme or enter a story idea for Bunica." });
        return;
      }

      const chapterNumber = previousChapters.length + 1;
      const isFirstChapter = chapterNumber === 1;

      const systemInstruction = [
        "You are Bunica (a loving Moldovan grandmother) sitting on a woven Moldovan rug beneath an ancient oak tree in a sunlit meadow, reading fairy tales to your 5-year-old grandson who wears a tall căciulă hat and an embroidered ie shirt.",
        "Craft heartwarming, nostalgic, age-appropriate (ages 5–10, enchanting for parents too) Moldovan fairy tales rooted in authentic folklore (Făt-Frumos, Ileana Cosânzeana, Păcală, Codrii Moldovei, talking woodland animals, enchanted springs, golden apples, kind peasants, clever villagers, and gentle magic—never scary or violent).",
        "Voice & Tone: Warm, tender, rhythmic, sensory—like a beloved grandmother's voice ('A fost odată ca niciodată...', 'Once upon a time, when the oak leaves whispered...').",
        "Bilingual Quality: Write BOTH English and natural, idiomatic, poetic Romanian for every field. The Romanian should feel genuinely Moldovan/Romanian in storytelling cadence (using endearing folklore turns of phrase, accurate diacritics like ă, â, î, ș, ț).",
        "Length & Structure: Write 3 to 4 vivid paragraphs per chapter (each paragraph 40–70 words). Keep the story cozy and easy to read aloud.",
        shouldConclude
          ? "This MUST be the final chapter: set isEnding to true, leave choices as an empty array [], and bring the adventure to a deeply comforting, joyful Moldovan storybook ending."
          : "Unless the story has already reached 5 chapters, keep isEnding as false and offer exactly 3 whimsical, distinct choices for the child to guide what happens next.",
      ].join("\n\n");

      let userPrompt = "";
      if (isFirstChapter) {
        userPrompt = customPrompt
          ? `Begin Chapter 1 of a brand-new Moldovan fairy tale inspired by this request: "${customPrompt}".${theme && theme !== "custom" ? ` Draw inspiration from the folklore tradition of ${theme}.` : ""} Introduce the hero, the enchanting Moldovan setting (oak forests, singing streams, village cottages, or flower meadows), and end at a curious moment with 3 choices.`
          : `Begin Chapter 1 of a classic Moldovan fairy tale inspired by the folklore theme: "${theme}". Set a magical scene in the Moldovan countryside and end with 3 whimsical choices for what happens next.`;
      } else {
        const recap = previousChapters
          .map(
            (ch) =>
              `Chapter ${ch.chapterNumber} (${ch.titleEn}): ${ch.summaryEn}${ch.chosenOptionEn ? ` -> The child chose: "${ch.chosenOptionEn}"` : ""}`
          )
          .join("\n");

        userPrompt = `Continue the story into Chapter ${chapterNumber}.\n\nStory so far:\n${recap}\n\nLatest choice made by the child: "${chosenOption?.en ?? "Continue the journey"}" (Romanian: "${chosenOption?.ro ?? ""}").\n\n${
          shouldConclude
            ? "Weave everything together into a heartwarming, memorable final chapter with a gentle blessing/moral, and set isEnding to true with empty choices []."
            : "Develop the tale gracefully based on that choice, keep the magical Moldovan folklore spirit alive, and offer 3 fresh whimsical choices for the next turn."
        }`;
      }

      const ai = getGeminiClient();

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: chapterResponseSchema,
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        res.status(502).json({ error: "Bunica paused for a moment and could not find the page. Please try again." });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({
        chapterNumber,
        ...parsed,
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status = typeof errorObj?.status === "number" ? errorObj.status : 500;
      const message = errorObj?.message || "Unexpected error generating story.";

      if (status === 403 || status === 400 || message.includes("API_KEY")) {
        res.status(status === 400 ? 400 : 403).json({
          error: "Gemini API key issue detected. Please verify GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }
      if (status === 429) {
        res.status(429).json({
          error: "Bunica's storybook is resting briefly due to rate limits. Please try again in a moment.",
        });
        return;
      }

      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === "production") {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*path}", (_req, res) => {
      const indexPath = path.join(distDir, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Application build not found.");
      }
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
