module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();

  // حماية بسيطة: غير الطلبات اللي جاية من الموقع ديالك
  const origin = req.headers.origin || "";
  if (!origin.endsWith("//" + req.headers.host)) return res.status(403).end();

  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(403).json({ error: "NO_KEY" });

  const { contents, systemInstruction, generationConfig } = req.body || {};
  if (!contents) return res.status(400).json({ error: "NO_CONTENT" });

  try {
    const r = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents, systemInstruction, generationConfig })
      }
    );
    res.status(r.status).json(await r.json());
  } catch (e) {
    res.status(502).json({ error: "UPSTREAM" });
  }
};
