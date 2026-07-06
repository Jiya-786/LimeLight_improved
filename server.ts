import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey || "MOCK_KEY", // Handle key securely, fallback if not set to prevent startup crash
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Helper to check for key and throw a clear error
function verifyGeminiKey() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured in the environment. Please add it in Settings > Secrets.");
  }
}

// ==================== API ROUTES ====================

// 1. Script Parsing Endpoint
app.post("/api/ai/parse", async (req, res) => {
  try {
    verifyGeminiKey();
    const { text } = req.body;
    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "Missing required 'text' field" });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are an expert live event producer. Parse the following stage host script into structured segments based on natural transitions, headings, or paragraph boundaries. 
For each segment, provide:
- A short name (max 4 words) describing the segment's milestone
- An estimated speaking duration in seconds (assume approx 130 words per minute, plus 15 seconds buffer padding for stage transitions, minimum 30 seconds)
- The exact original segment text.

Script to parse:
"""
${text}
"""

Return a JSON object with a 'segments' array. Use this schema:
{
  "segments": [
    {
      "name": "string",
      "duration": number,
      "text": "string"
    }
  ]
}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["segments"],
          properties: {
            segments: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["name", "duration", "text"],
                properties: {
                  name: { type: Type.STRING },
                  duration: { type: Type.INTEGER },
                  text: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const resultText = response.text || "{}";
    res.json(JSON.parse(resultText));
  } catch (error: any) {
    console.error("Parse Error:", error);
    res.status(500).json({ error: error.message || "Failed to parse script" });
  }
});

// 2. Expand Segment Endpoint (Multi-option script suggestions A, B, C)
app.post("/api/ai/expand", async (req, res) => {
  try {
    verifyGeminiKey();
    const { text, currentDuration, targetDuration, context } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Missing required 'text' field" });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are a professional emcee stage co-pilot. The host has an original speech block of estimated ${currentDuration || 60} seconds, and needs to expand it to ${targetDuration || 120} seconds because a speaker is late or we have dead air.
Original Script:
"""
${text}
"""

Event context/topic: "${context || "general live event"}"

Generate exactly three distinct professional options (Option A, Option B, and Option C) to fill the extra time.
CRITICAL CONSTRAINT: Each option MUST retain the exact original script text completely intact and unchanged. You must ONLY weave or append relevant, engaging, context-aware extra lines of speech (such as sponsor gratitude, interactive crowd questions, related trivia, or warm stories) around the original script.

For each option, provide:
1. 'label': 'A', 'B', or 'C'
2. 'title': A short catchy title (max 5 words) explaining the filler strategy (e.g., 'Sponsor Gratitude', 'Interactive Audience Poll', 'Historical Trivia')
3. 'text': The full expanded script (which includes the complete, exact original script plus the newly added lines).

Return a JSON object with an 'options' array. Use this schema:
{
  "options": [
    {
      "label": "string",
      "title": "string",
      "text": "string"
    }
  ]
}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["options"],
          properties: {
            options: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["label", "title", "text"],
                properties: {
                  label: { type: Type.STRING },
                  title: { type: Type.STRING },
                  text: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const resultText = response.text || "{}";
    res.json(JSON.parse(resultText));
  } catch (error: any) {
    console.error("Expand Error:", error);
    res.status(500).json({ error: error.message || "Failed to expand segment" });
  }
});

// 3. Shrink Segment Endpoint (Multi-option script suggestions A, B, C)
app.post("/api/ai/shrink", async (req, res) => {
  try {
    verifyGeminiKey();
    const { text, targetDuration, context } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Missing required 'text' field" });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are a professional emcee stage co-pilot. The host has a speech block and needs to shorten it to roughly ${targetDuration || 45} seconds because we are running ahead of schedule.
Original Script:
"""
${text}
"""

Event context/topic: "${context || "general live event"}"

Generate exactly three distinct professional condensed options (Option A, Option B, and Option C).
CRITICAL CONSTRAINT: Retain the absolute core message and critical details of the original script. Trim unnecessary fluff or transitional phrases, but keep key names, core sponsors, or announcements intact.

For each option, provide:
1. 'label': 'A', 'B', or 'C'
2. 'title': A short title (max 5 words) explaining the shortening strategy (e.g., 'Core Message Only', 'Ultra Concise Opening', 'Direct Call to Action')
3. 'text': The shortened script text.

Return a JSON object with an 'options' array. Use this schema:
{
  "options": [
    {
      "label": "string",
      "title": "string",
      "text": "string"
    }
  ]
}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["options"],
          properties: {
            options: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["label", "title", "text"],
                properties: {
                  label: { type: Type.STRING },
                  title: { type: Type.STRING },
                  text: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const resultText = response.text || "{}";
    res.json(JSON.parse(resultText));
  } catch (error: any) {
    console.error("Shrink Error:", error);
    res.status(500).json({ error: error.message || "Failed to shrink segment" });
  }
});

// 4. AI Line Injection Endpoint
app.post("/api/ai/inject", async (req, res) => {
  try {
    verifyGeminiKey();
    const { text, instruction, context } = req.body;
    if (!text || !instruction) {
      return res.status(400).json({ error: "Missing required fields 'text' or 'instruction'" });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are a professional emcee stage co-pilot. Naturally weave the following host announcement/instruction into the current script block.
Original Script:
"""
${text}
"""

Announcement/Instruction to weave: "${instruction}"
Event context: "${context || "general live event"}"

CRITICAL CONSTRAINT: Weave the announcement smoothly and naturally as a transition or key point. Do not replace or lose the core of the original text, but blend the new announcement into the script flow.
Return a JSON object with a single 'text' property containing the updated script. Schema:
{
  "text": "string"
}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["text"],
          properties: {
            text: { type: Type.STRING }
          }
        }
      }
    });

    const resultText = response.text || "{}";
    res.json(JSON.parse(resultText));
  } catch (error: any) {
    console.error("Injection Error:", error);
    res.status(500).json({ error: error.message || "Failed to weave line injection" });
  }
});

// ==================== VITE INTERFACE AND ASSETS ====================

async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

setupServer();
