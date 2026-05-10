export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
  const GIST_ID = process.env.GIST_ID;
  const GIST_FILE = "events.json";
  const GIST_URL = `https://api.github.com/gists/${GIST_ID}`;
  const headers = {
    "Authorization": `Bearer ${GITHUB_TOKEN}`,
    "Accept": "application/vnd.github+json",
    "Content-Type": "application/json",
    "X-GitHub-Api-Version": "2022-11-28"
  };

  if (req.method === "GET") {
    const r = await fetch(GIST_URL, { headers });
    if (!r.ok) return res.status(500).json({ error: "Failed to fetch gist" });
    const data = await r.json();
    const raw = data.files[GIST_FILE]?.content || "[]";
    return res.status(200).json(JSON.parse(raw));
  }

  if (req.method === "POST") {
    const events = req.body;
    if (!Array.isArray(events)) return res.status(400).json({ error: "Body must be array" });
    const r = await fetch(GIST_URL, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ files: { [GIST_FILE]: { content: JSON.stringify(events, null, 2) } } })
    });
    if (!r.ok) return res.status(500).json({ error: "Failed to update gist" });
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
