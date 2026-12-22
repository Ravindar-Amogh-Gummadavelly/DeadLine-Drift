export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is not configured on the server." });
  }

  const { mode, stage, levelName, subtitle, mechanics, timeLeft, stats } = req.body || {};
  if (mode !== "hint" && mode !== "analyze") {
    return res.status(400).json({ error: "Invalid mode. Use 'hint' or 'analyze'." });
  }
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  let prompt = "";
  if (mode === "hint") {
    prompt = `You are the AI Deadline Coach for the 2D platformer "Deadline Drift".
Give a concise, practical 2-sentence gameplay hint for Level ${stage}: "${levelName}" (${subtitle}).
Actual level mechanics present: ${mechanics || "standard platforms and hazard ground"}.
Remaining time: ${Number(timeLeft || 0).toFixed(1)}s.
Do not invent mechanics that aren't listed.`;
  } else {
    prompt = `You are the AI Performance Coach for "Deadline Drift".
Analyze this player's actual run statistics:
- Current/Last Level: ${stage} (${levelName})
- Total Time Used: ${Number(stats?.totalTime || 0).toFixed(1)}s
- Total Attempts: ${stats?.attempts ?? 0}
- Traps Triggered: ${stats?.traps ?? 0}
Give a concise 2-3 sentence summary and 1 practical improvement tip. Never fabricate missing stats.`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 160, temperature: 0.6 },
        }),
      }
    );
    clearTimeout(timer);

    if (!response.ok) {
      return res.status(response.status).json({
        error:
          response.status === 429
            ? "Free-tier quota reached. Please wait a moment and try again."
            : "AI Coach is temporarily unavailable.",
      });
    }

    const data = await response.json();
    const text =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "Stay focused, watch the platform timing, and keep moving!";

    return res.status(200).json({ reply: text });
  } catch (err) {
    clearTimeout(timer);
    if (err?.name === "AbortError") {
      return res.status(504).json({ error: "AI Coach timed out. Keep playing!" });
    }
    return res.status(500).json({ error: "Failed to reach AI Coach." });
  }
}

