// Writes the one-line caption printed on a friend's photo envelope.
// Uses OpenAI's vision model on up to 4 of the photos they're in.
// Set OPENAI_API_KEY in Vercel → Project → Settings → Environment Variables.
// If TRUSTEDROUTER_API_KEY is set, the same request goes through TrustedRouter
// (OpenAI-compatible, no prompt logging) and falls back to OpenAI directly if that fails.

const ALLOWED = "https://eltoeagrbealczcxoqmx.supabase.co/storage/v1/object/public/pics/";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const routes = [];
  if (process.env.TRUSTEDROUTER_API_KEY) routes.push({
    url: "https://api.trustedrouter.com/v1/chat/completions",
    key: process.env.TRUSTEDROUTER_API_KEY,
    model: process.env.TRUSTEDROUTER_MODEL || "openai/gpt-4o-mini",
  });
  if (process.env.OPENAI_API_KEY) routes.push({
    url: "https://api.openai.com/v1/chat/completions",
    key: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
  });
  if (!routes.length) return res.status(501).json({ error: "no AI key set" });

  const { name = "", night = "", urls = [] } = req.body || {};
  const imgs = (Array.isArray(urls) ? urls : [])
    .filter(u => typeof u === "string" && u.startsWith(ALLOWED))
    .slice(0, 4)
    .map(u => ({ type: "image_url", image_url: { url: u, detail: "low" } }));
  if (!imgs.length) return res.status(400).json({ error: "no photos" });

  const messages = [
    {
      role: "system",
      content:
        "You write the caption a photo lab prints on someone's envelope of prints. " +
        "One line, at most 9 words, lowercase, dry and warm, about what is actually visible " +
        "(activity, setting, mood, a funny detail). No emojis, hashtags, quotes or names.",
    },
    {
      role: "user",
      content: [
        { type: "text", text: `Prints of ${String(name).slice(0, 24)} from "${String(night).slice(0, 40)}".` },
        ...imgs,
      ],
    },
  ];
  for (const route of routes) {
    try {
      const r = await fetch(route.url, {
        method: "POST",
        headers: { Authorization: `Bearer ${route.key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: route.model, max_tokens: 40, messages }),
      });
      if (!r.ok) continue;
      const j = await r.json();
      const caption = j?.choices?.[0]?.message?.content?.trim()?.replace(/^["']|["']$/g, "");
      if (!caption) continue;
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({ caption, via: route.url.includes("trustedrouter") ? "trustedrouter" : "openai" });
    } catch (e) { /* try next route */ }
  }
  return res.status(502).json({ error: "caption failed" });
}
}
